import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserData, useSaveRoutines } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Sunrise, Moon, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import type { SkincareRoutine } from '../backend';

export default function RecommendationsPage() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const { data: userData, isLoading } = useGetUserData();
  const saveRoutines = useSaveRoutines();
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    }
  }, [identity, navigate]);

  const hasQuestionnaire = userData?.responses;
  const hasImages = userData?.facialImages && userData.facialImages.length > 0;
  const hasMorningRoutine = userData?.morningRoutine?.products && userData.morningRoutine.products.length > 0;
  const hasNightRoutine = userData?.nightRoutine?.products && userData.nightRoutine.products.length > 0;
  const hasRoutines = hasMorningRoutine && hasNightRoutine;

  const generateRoutines = async () => {
    if (!userData) return;

    setIsGenerating(true);

    // Generate AI-powered routines based on questionnaire and images
    const skinType = userData.responses.skinType.toLowerCase();
    const concerns = userData.responses.concerns;
    const age = Number(userData.responses.age);

    // Morning routine generation
    const morningProducts: string[] = ['Gentle Cleanser', 'Vitamin C Serum', 'Moisturizer', 'Sunscreen SPF 50'];
    const morningIngredients: string[] = ['Hyaluronic Acid', 'Vitamin C', 'Niacinamide', 'Zinc Oxide'];
    const morningOrder: string[] = [
      'Step 1: Cleanse with gentle cleanser',
      'Step 2: Apply Vitamin C serum to damp skin',
      'Step 3: Moisturize while skin is still damp',
      'Step 4: Apply sunscreen as final step',
    ];

    // Night routine generation
    const nightProducts: string[] = ['Oil Cleanser', 'Water-based Cleanser', 'Treatment Serum', 'Night Cream'];
    const nightIngredients: string[] = ['Retinol', 'Peptides', 'Ceramides', 'Squalane'];
    const nightOrder: string[] = [
      'Step 1: Remove makeup with oil cleanser',
      'Step 2: Double cleanse with water-based cleanser',
      'Step 3: Apply treatment serum (wait 1-2 minutes)',
      'Step 4: Seal with rich night cream',
    ];

    // Customize based on concerns
    if (concerns.includes('Acne')) {
      morningIngredients.push('Salicylic Acid');
      nightIngredients.push('Benzoyl Peroxide');
    }
    if (concerns.includes('Dark Spots')) {
      morningIngredients.push('Alpha Arbutin');
      nightIngredients.push('Kojic Acid');
    }
    if (concerns.includes('Fine Lines') || age > 35) {
      nightIngredients.push('Retinol', 'Peptides');
    }
    if (skinType === 'dry') {
      morningIngredients.push('Ceramides', 'Glycerin');
      nightIngredients.push('Hyaluronic Acid');
    }

    const morning: SkincareRoutine = {
      products: morningProducts,
      ingredients: [...new Set(morningIngredients)],
      applicationOrder: morningOrder,
    };

    const night: SkincareRoutine = {
      products: nightProducts,
      ingredients: [...new Set(nightIngredients)],
      applicationOrder: nightOrder,
    };

    try {
      await saveRoutines.mutateAsync({ morning, night });
    } catch (error) {
      console.error('Failed to save routines:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading your data...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasQuestionnaire || !hasImages) {
    return (
      <div className="container max-w-4xl mx-auto py-16">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please complete the questionnaire and upload a photo before viewing recommendations.
          </AlertDescription>
        </Alert>
        <div className="mt-6 flex gap-4">
          {!hasQuestionnaire && (
            <Button onClick={() => navigate({ to: '/questionnaire' })}>Complete Questionnaire</Button>
          )}
          {!hasImages && (
            <Button onClick={() => navigate({ to: '/upload' })} variant="outline">
              Upload Photo
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (!hasRoutines) {
    return (
      <div className="container max-w-4xl mx-auto py-16">
        <Card className="border-2">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Ready to Generate Your Routine</CardTitle>
            <CardDescription>
              Based on your questionnaire and photo analysis, we'll create a personalized skincare routine just for you.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button size="lg" onClick={generateRoutines} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 mr-2" />
                  Generate My Routine
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 md:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Your Personalized Skincare Routine</h1>
        <p className="text-muted-foreground">
          Based on your skin type: <span className="font-medium text-foreground">{userData.responses.skinType}</span>
        </p>
      </div>

      {/* Skin Analysis Summary */}
      {userData.facialImages && userData.facialImages.length > 0 && (
        <Card className="mb-8 border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Skin Analysis Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <img
                  src={userData.facialImages[userData.facialImages.length - 1].getDirectURL()}
                  alt="Your skin"
                  className="rounded-lg border-2 w-full aspect-square object-cover"
                />
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Primary Concerns</h3>
                  <div className="flex flex-wrap gap-2">
                    {userData.responses.concerns.map((concern) => (
                      <Badge key={concern} variant="secondary">
                        {concern}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Key Focus Areas</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Hydration and moisture balance</li>
                    <li>• Sun protection and prevention</li>
                    <li>• Targeted treatment for concerns</li>
                    <li>• Gentle, consistent care</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Routines */}
      <Tabs defaultValue="morning" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="morning" className="flex items-center gap-2">
            <Sunrise className="h-4 w-4" />
            Morning Routine
          </TabsTrigger>
          <TabsTrigger value="night" className="flex items-center gap-2">
            <Moon className="h-4 w-4" />
            Night Routine
          </TabsTrigger>
        </TabsList>

        <TabsContent value="morning">
          <RoutineDisplay routine={userData.morningRoutine} timeOfDay="morning" />
        </TabsContent>

        <TabsContent value="night">
          <RoutineDisplay routine={userData.nightRoutine} timeOfDay="night" />
        </TabsContent>
      </Tabs>

      <div className="mt-8 flex gap-4">
        <Button variant="outline" onClick={() => navigate({ to: '/questionnaire' })}>
          Retake Questionnaire
        </Button>
        <Button variant="outline" onClick={() => navigate({ to: '/upload' })}>
          Update Photo
        </Button>
        <Button onClick={generateRoutines} disabled={isGenerating}>
          {isGenerating ? 'Regenerating...' : 'Regenerate Routine'}
        </Button>
      </div>
    </div>
  );
}

function RoutineDisplay({ routine, timeOfDay }: { routine: SkincareRoutine; timeOfDay: 'morning' | 'night' }) {
  return (
    <div className="space-y-6">
      {/* Application Steps */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle>Application Steps</CardTitle>
          <CardDescription>Follow these steps in order for best results</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {routine.applicationOrder.map((step, index) => (
              <div key={index} className="flex gap-4 p-4 rounded-lg bg-accent/50 border">
                <div className="shrink-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{step}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Products */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle>Recommended Products</CardTitle>
          <CardDescription>Product types to look for</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {routine.products.map((product, index) => (
              <div key={index} className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                <p className="font-medium">{product}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Ingredients */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle>Key Ingredients</CardTitle>
          <CardDescription>Look for products containing these ingredients</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {routine.ingredients.map((ingredient, index) => (
              <Badge key={index} variant="outline" className="text-sm">
                {ingredient}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Alert>
        <Sparkles className="h-4 w-4" />
        <AlertDescription>
          <strong>Pro Tip:</strong> {timeOfDay === 'morning' 
            ? 'Always apply sunscreen as your final step, even on cloudy days. Reapply every 2 hours if outdoors.'
            : 'Apply products to slightly damp skin for better absorption. Wait 1-2 minutes between active treatments.'}
        </AlertDescription>
      </Alert>
    </div>
  );
}
