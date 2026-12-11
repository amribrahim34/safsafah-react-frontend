import { getBeautyQuestionnaireServer } from '@/lib/api/server/beauty';
import QuizClient from './_components/QuizClient';

// The questions come from the server (cached for an hour), so the quiz opens with no spinner.
export default async function SkinQuizPage() {
  const initialOptions = await getBeautyQuestionnaireServer();
  return <QuizClient initialOptions={initialOptions} />;
}
