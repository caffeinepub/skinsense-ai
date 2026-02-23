import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Sparkles, Camera, ClipboardList, Heart } from 'lucide-react';

export default function LandingPage() {
  const { login, loginStatus } = useInternetIdentity();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)]">
      {/* Hero Section */}
      <section
        className="relative py-20 md:py-32 overflow-hidden"
        style={{
          backgroundImage: 'url(/assets/generated/hero-bg.dim_1920x1080.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/90 to-background/80 backdrop-blur-sm" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              AI-Powered Skincare Analysis
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-foreground via-primary to-chart-2 bg-clip-text text-transparent">
              Your Personal Skincare Journey Starts Here
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get personalized skincare recommendations based on AI analysis of your skin and lifestyle. Simple, smart, and tailored just for you.
            </p>
            <div className="pt-4">
              <Button size="lg" onClick={handleLogin} disabled={loginStatus === 'logging-in'} className="text-lg px-8 py-6">
                {loginStatus === 'logging-in' ? 'Logging in...' : 'Get Started Free'}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-accent/5">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Three simple steps to discover your perfect skincare routine
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-chart-1/10 flex items-center justify-center mb-4">
                  <ClipboardList className="h-6 w-6 text-chart-1" />
                </div>
                <CardTitle>1. Answer Questions</CardTitle>
                <CardDescription>
                  Complete our 12-question assessment about your skin type, concerns, and lifestyle habits.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
                  <Camera className="h-6 w-6 text-chart-2" />
                </div>
                <CardTitle>2. Upload Photo</CardTitle>
                <CardDescription>
                  Share a clear photo of your face for AI-powered skin analysis and condition detection.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-chart-4/10 flex items-center justify-center mb-4">
                  <Heart className="h-6 w-6 text-chart-4" />
                </div>
                <CardTitle>3. Get Your Routine</CardTitle>
                <CardDescription>
                  Receive personalized morning and night skincare routines with product and ingredient recommendations.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <Card className="border-2 bg-gradient-to-br from-primary/5 to-chart-2/5">
            <CardContent className="py-12 text-center space-y-6">
              <img src="/assets/generated/analysis-icon.dim_256x256.png" alt="Analysis" className="h-20 w-20 mx-auto" />
              <h2 className="text-3xl font-bold">Ready to Transform Your Skincare?</h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                Join thousands discovering their perfect skincare routine with AI-powered analysis.
              </p>
              <Button size="lg" onClick={handleLogin} disabled={loginStatus === 'logging-in'} className="text-lg px-8 py-6">
                {loginStatus === 'logging-in' ? 'Logging in...' : 'Start Your Analysis'}
              </Button>
              <p className="text-sm text-muted-foreground">
                Educational prototype • Not medical advice
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
