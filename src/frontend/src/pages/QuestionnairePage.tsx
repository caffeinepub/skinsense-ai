import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetQuestionnaire, useSubmitQuestionnaire } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Checkbox } from '../components/ui/checkbox';
import { Input } from '../components/ui/input';
import { Progress } from '../components/ui/progress';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import type { QuestionnaireResponse } from '../backend';

const QUESTIONS = [
  {
    id: 'skinType',
    title: 'What is your skin type?',
    type: 'radio' as const,
    options: ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive'],
  },
  {
    id: 'concerns',
    title: 'What are your primary skin concerns? (Select all that apply)',
    type: 'checkbox' as const,
    options: ['Acne', 'Dark Spots', 'Fine Lines', 'Large Pores', 'Redness', 'Dullness', 'Uneven Texture'],
  },
  {
    id: 'sensitivity',
    title: 'How sensitive is your skin?',
    type: 'radio' as const,
    options: ['Not Sensitive', 'Slightly Sensitive', 'Moderately Sensitive', 'Very Sensitive'],
  },
  {
    id: 'age',
    title: 'What is your age?',
    type: 'number' as const,
  },
  {
    id: 'sunExposure',
    title: 'How much sun exposure do you get daily?',
    type: 'radio' as const,
    options: ['Minimal (mostly indoors)', 'Moderate (some outdoor time)', 'High (frequently outdoors)'],
  },
  {
    id: 'stress',
    title: 'How would you rate your stress levels?',
    type: 'radio' as const,
    options: ['Low', 'Moderate', 'High'],
  },
  {
    id: 'sleep',
    title: 'How many hours of sleep do you get per night?',
    type: 'radio' as const,
    options: ['Less than 5', '5-6 hours', '7-8 hours', 'More than 8'],
  },
  {
    id: 'diet',
    title: 'How would you describe your diet?',
    type: 'radio' as const,
    options: ['Balanced and healthy', 'Mostly healthy', 'Average', 'Needs improvement'],
  },
  {
    id: 'hydration',
    title: 'How much water do you drink daily?',
    type: 'radio' as const,
    options: ['Less than 4 glasses', '4-6 glasses', '7-8 glasses', 'More than 8 glasses'],
  },
  {
    id: 'currentRoutine',
    title: 'Do you currently have a skincare routine?',
    type: 'radio' as const,
    options: ['No routine', 'Basic (cleanser only)', 'Moderate (cleanser + moisturizer)', 'Advanced (multiple steps)'],
  },
  {
    id: 'productPreference',
    title: 'What type of products do you prefer?',
    type: 'radio' as const,
    options: ['Natural/Organic', 'Clinical/Medical-grade', 'Drugstore', 'No preference'],
  },
  {
    id: 'budget',
    title: 'What is your skincare budget preference?',
    type: 'radio' as const,
    options: ['Budget-friendly', 'Mid-range', 'Premium', 'No budget limit'],
  },
];

export default function QuestionnairePage() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const { data: existingQuestionnaire, isLoading: loadingExisting } = useGetQuestionnaire();
  const submitQuestionnaire = useSubmitQuestionnaire();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    }
  }, [identity, navigate]);

  useEffect(() => {
    if (existingQuestionnaire) {
      // Pre-fill with existing answers
      const prefilledAnswers: Record<string, any> = {
        skinType: existingQuestionnaire.skinType,
        concerns: existingQuestionnaire.concerns,
        age: Number(existingQuestionnaire.age),
      };
      
      // Parse lifestyle factors
      existingQuestionnaire.lifestyleFactors.forEach((factor) => {
        const [key, value] = factor.split(':');
        if (key && value) {
          prefilledAnswers[key.trim()] = value.trim();
        }
      });
      
      setAnswers(prefilledAnswers);
    }
  }, [existingQuestionnaire]);

  const question = QUESTIONS[currentQuestion];
  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100;
  const isLastQuestion = currentQuestion === QUESTIONS.length - 1;

  const handleNext = () => {
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    // Build lifestyle factors array
    const lifestyleFactors = [
      `sunExposure: ${answers.sunExposure || 'Not specified'}`,
      `stress: ${answers.stress || 'Not specified'}`,
      `sleep: ${answers.sleep || 'Not specified'}`,
      `diet: ${answers.diet || 'Not specified'}`,
      `hydration: ${answers.hydration || 'Not specified'}`,
      `currentRoutine: ${answers.currentRoutine || 'Not specified'}`,
      `productPreference: ${answers.productPreference || 'Not specified'}`,
      `budget: ${answers.budget || 'Not specified'}`,
      `sensitivity: ${answers.sensitivity || 'Not specified'}`,
    ];

    const response: QuestionnaireResponse = {
      skinType: answers.skinType || 'Unknown',
      concerns: answers.concerns || [],
      age: BigInt(answers.age || 25),
      lifestyleFactors,
    };

    await submitQuestionnaire.mutateAsync(response);
    navigate({ to: '/upload' });
  };

  const isQuestionAnswered = () => {
    const answer = answers[question.id];
    if (question.type === 'checkbox') {
      return Array.isArray(answer) && answer.length > 0;
    }
    return answer !== undefined && answer !== '';
  };

  const canProceed = isQuestionAnswered();

  if (loadingExisting) {
    return (
      <div className="container max-w-3xl mx-auto py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground">Loading questionnaire...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl mx-auto py-8 md:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Skin Assessment</h1>
        <p className="text-muted-foreground">
          Question {currentQuestion + 1} of {QUESTIONS.length}
        </p>
        <Progress value={progress} className="mt-4" />
      </div>

      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-2xl">{question.title}</CardTitle>
          {question.type === 'checkbox' && (
            <CardDescription>You can select multiple options</CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {question.type === 'radio' && (
            <RadioGroup
              value={answers[question.id] || ''}
              onValueChange={(value) => setAnswers({ ...answers, [question.id]: value })}
            >
              <div className="space-y-3">
                {question.options?.map((option) => (
                  <div key={option} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                    <RadioGroupItem value={option} id={option} />
                    <Label htmlFor={option} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {question.type === 'checkbox' && (
            <div className="space-y-3">
              {question.options?.map((option) => (
                <div key={option} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                  <Checkbox
                    id={option}
                    checked={(answers[question.id] || []).includes(option)}
                    onCheckedChange={(checked) => {
                      const current = answers[question.id] || [];
                      const updated = checked
                        ? [...current, option]
                        : current.filter((item: string) => item !== option);
                      setAnswers({ ...answers, [question.id]: updated });
                    }}
                  />
                  <Label htmlFor={option} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          )}

          {question.type === 'number' && (
            <div className="space-y-2">
              <Input
                type="number"
                placeholder="Enter your age"
                value={answers[question.id] || ''}
                onChange={(e) => setAnswers({ ...answers, [question.id]: parseInt(e.target.value) || '' })}
                min="1"
                max="120"
              />
            </div>
          )}

          <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={handleBack} disabled={currentQuestion === 0}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            {isLastQuestion ? (
              <Button onClick={handleSubmit} disabled={!canProceed || submitQuestionnaire.isPending}>
                {submitQuestionnaire.isPending ? (
                  'Submitting...'
                ) : (
                  <>
                    Complete
                    <CheckCircle2 className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            ) : (
              <Button onClick={handleNext} disabled={!canProceed}>
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
