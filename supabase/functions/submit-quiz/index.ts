import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { gradeQuiz } from '../../../src/lib/quizGrading.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Authentication required.' }, 401);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse({ error: 'Quiz submission is not configured.' }, 500);
    }

    const length = Number(request.headers.get('content-length') || 0);
    if (length > 64 * 1024) return jsonResponse({ error: 'Submission is too large.' }, 413);
    let body: Record<string, unknown>;
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse({ error: 'Invalid quiz submission.' }, 400);
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: 'Invalid quiz submission.' }, 400);
    }
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
      typeof body.quiz_id !== 'string' || !uuidPattern.test(body.quiz_id) ||
      !body.answers || typeof body.answers !== 'object' || Array.isArray(body.answers)) {
      return jsonResponse({ error: 'Invalid quiz submission.' }, 400);
    }

    const caller = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: { user }, error: authError } = await caller.auth.getUser();
    if (authError || !user) return jsonResponse({ error: 'Authentication required.' }, 401);

    const service = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: profile, error: profileError } = await service
      .from('profiles')
      .select('role,is_active')
      .eq('id', user.id)
      .single();
    if (profileError || profile?.role !== 'student' || profile.is_active !== true) {
      return jsonResponse({ error: 'Student access required.' }, 403);
    }

    const { data: quiz, error: quizError } = await service
      .from('quizzes')
      .select('id,group_id,deadline,token_reward,passing_score,questions')
      .eq('id', body.quiz_id)
      .single();
    if (quizError || !quiz) return jsonResponse({ error: 'Quiz not found.' }, 404);
    const { data: enrollment, error: enrollmentError } = await service
      .from('group_students')
      .select('student_id')
      .eq('group_id', quiz.group_id)
      .eq('student_id', user.id)
      .maybeSingle();
    if (enrollmentError) {
      console.error('Could not verify quiz enrollment:', enrollmentError.message);
      return jsonResponse({ error: 'Could not verify quiz access.' }, 500);
    }
    if (!enrollment) return jsonResponse({ error: 'You are not enrolled in this quiz group.' }, 403);
    if (!Array.isArray(quiz.questions) || !quiz.questions.length ||
      new Date(quiz.deadline).getTime() <= Date.now()) {
      return jsonResponse({ error: 'This quiz is unavailable.' }, 400);
    }
    if (!Number.isInteger(quiz.token_reward) || quiz.token_reward < 0 || quiz.token_reward > 10000 ||
      !Number.isInteger(quiz.passing_score) || quiz.passing_score < 0 || quiz.passing_score > 100) {
      return jsonResponse({ error: 'This quiz is not configured correctly.' }, 500);
    }

    const questionIds = quiz.questions.map((question: { id?: unknown }) => question?.id);
    if (questionIds.some((id: unknown) => typeof id !== 'string' || id.length > 100) ||
      new Set(questionIds).size !== questionIds.length) {
      return jsonResponse({ error: 'This quiz is not configured correctly.' }, 500);
    }
    const answerEntries = Object.entries(body.answers as Record<string, unknown>);
    if (answerEntries.length > questionIds.length ||
      answerEntries.some(([id, answer]) => !questionIds.includes(id) ||
        typeof answer !== 'string' || answer.length > 500)) {
      return jsonResponse({ error: 'Invalid quiz answers.' }, 400);
    }

    const { data: answerRows, error: answerError } = await service
      .from('quiz_answer_keys')
      .select('question_id,correct_answer')
      .eq('quiz_id', quiz.id);
    if (answerError || !answerRows || answerRows.length !== questionIds.length) {
      console.error('Could not load the quiz answer key:', answerError?.message || 'Answer count mismatch.');
      return jsonResponse({ error: 'This quiz is not configured correctly.' }, 500);
    }
    const answerKeyIds = new Set(answerRows.map(row => row.question_id));
    if (questionIds.some((id: string) => !answerKeyIds.has(id))) {
      return jsonResponse({ error: 'This quiz is not configured correctly.' }, 500);
    }
    const answers = Object.fromEntries(answerEntries) as Record<string, string>;
    const grade = gradeQuiz(
      answerRows.map(row => ({ id: row.question_id, correct_answer: row.correct_answer })),
      answers,
      quiz.passing_score ?? 70,
      quiz.token_reward
    );

    const { data: submission, error: submissionError } = await service
      .from('quiz_submissions')
      .insert({
        quiz_id: quiz.id,
        student_id: user.id,
        score: grade.score,
        tokens_earned: grade.tokensEarned,
        answers
      })
      .select('id,quiz_id,student_id,score,tokens_earned,answers,submitted_at')
      .single();
    if (submissionError) {
      const alreadySubmitted = submissionError.code === '23505';
      return jsonResponse({
        error: alreadySubmitted ? 'You have already submitted this quiz.' : 'Could not save quiz submission.'
      }, alreadySubmitted ? 409 : 500);
    }

    return jsonResponse({
      score: grade.score,
      tokensEarned: grade.tokensEarned,
      passed: grade.passed,
      correctAnswers: grade.correctAnswers,
      submission
    });
  } catch (error) {
    console.error('Quiz submission failed:', error);
    return jsonResponse({ error: 'Could not submit the quiz.' }, 500);
  }
});
