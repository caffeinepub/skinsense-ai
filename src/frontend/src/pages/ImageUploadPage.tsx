import { useState, useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetFacialImages, useUploadFacialImage, useGetQuestionnaire } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Camera, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { ExternalBlob } from '../backend';

export default function ImageUploadPage() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const { data: questionnaire } = useGetQuestionnaire();
  const { data: existingImages } = useGetFacialImages();
  const uploadImage = useUploadFacialImage();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    } else if (!questionnaire) {
      navigate({ to: '/questionnaire' });
    }
  }, [identity, questionnaire, navigate]);

  useEffect(() => {
    if (existingImages && existingImages.length > 0) {
      const latestImage = existingImages[existingImages.length - 1];
      setPreviewUrl(latestImage.getDirectURL());
    }
  }, [existingImages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // Validate file type
    if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
      setError('Please upload a JPEG or PNG image');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setError(null);
    setUploadProgress(0);

    try {
      // Convert file to Uint8Array
      const arrayBuffer = await selectedFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Create ExternalBlob with progress tracking
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      await uploadImage.mutateAsync(blob);
      
      // Navigate to recommendations after successful upload
      setTimeout(() => {
        navigate({ to: '/recommendations' });
      }, 500);
    } catch (err: any) {
      setError(err.message || 'Upload failed. Please try again.');
      setUploadProgress(0);
    }
  };

  const hasExistingImage = existingImages && existingImages.length > 0;

  return (
    <div className="container max-w-3xl mx-auto py-8 md:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Upload Your Photo</h1>
        <p className="text-muted-foreground">
          Take or upload a clear photo of your face for AI-powered skin analysis
        </p>
      </div>

      <div className="grid gap-6">
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Photo Guidelines</CardTitle>
            <CardDescription>For best results, follow these tips:</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-chart-1 shrink-0 mt-0.5" />
                <span>Use natural lighting or bright indoor light</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-chart-1 shrink-0 mt-0.5" />
                <span>Face the camera directly with a neutral expression</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-chart-1 shrink-0 mt-0.5" />
                <span>Remove makeup if possible for accurate analysis</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-chart-1 shrink-0 mt-0.5" />
                <span>Ensure your entire face is visible and in focus</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
            <CardDescription>JPEG or PNG format, max 5MB</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {previewUrl && (
              <div className="relative aspect-square max-w-md mx-auto rounded-lg overflow-hidden border-2">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}

            {!previewUrl && (
              <div
                className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-2">Click to select an image</p>
                <p className="text-sm text-muted-foreground">or drag and drop</p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFileSelect}
              className="hidden"
            />

            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Uploading...</span>
                  <span className="font-medium">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1"
                disabled={uploadImage.isPending}
              >
                <Upload className="h-4 w-4 mr-2" />
                {selectedFile ? 'Change Photo' : 'Select Photo'}
              </Button>

              {selectedFile && !hasExistingImage && (
                <Button
                  onClick={handleUpload}
                  disabled={uploadImage.isPending}
                  className="flex-1"
                >
                  {uploadImage.isPending ? 'Uploading...' : 'Upload & Analyze'}
                </Button>
              )}

              {selectedFile && hasExistingImage && (
                <Button
                  onClick={handleUpload}
                  disabled={uploadImage.isPending}
                  className="flex-1"
                >
                  {uploadImage.isPending ? 'Uploading...' : 'Update Photo'}
                </Button>
              )}
            </div>

            {hasExistingImage && !selectedFile && (
              <Button onClick={() => navigate({ to: '/recommendations' })} className="w-full">
                Continue to Recommendations
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
