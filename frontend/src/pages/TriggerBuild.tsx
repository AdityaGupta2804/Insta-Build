import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Rocket,
  CheckCircle,
  AlertCircle,
  Code,
  Eye,
  EyeOff
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AuthenticatedLayout from '@/components/AuthenticatedLayout';
import { triggerBuild } from '@/lib/triggerBuild';

const TriggerBuild = () => {
  const [repoUrl, setRepoUrl] = useState('');
  const [vercelToken, setVercelToken] = useState('');
  const [renderToken, setRenderToken] = useState('');
  const [showVercel, setShowVercel] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!repoUrl) {
      toast({
        title: "Invalid Input",
        description: "Repository URL is required.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await triggerBuild({
        repoUrl,
        vercel_token: vercelToken || undefined,
        render_hook: renderToken || undefined,
      });

      toast({
        title: "Build Triggered!",
        description: `Build started. ID: ${response.buildId.slice(0, 8)}`,
      });

      navigate(`/builds/${response.buildId}`);
    } catch (error: any) {
      toast({
        title: "Failed to Trigger Build",
        description: error.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const isFormValid = repoUrl && isValidUrl(repoUrl);

  return (
    <AuthenticatedLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Trigger New Build
          </h1>
          <p className="text-muted-foreground">
            Provide a Git repository URL with a <code>.mini-ci.yml</code> configuration file
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Rocket className="h-5 w-5 mr-2 text-primary" />
                  Build Configuration
                </CardTitle>
                <CardDescription>
                  Configure your build and trigger deployment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="repoUrl">Repository URL *</Label>
                    <Input
                      id="repoUrl"
                      type="url"
                      placeholder="https://github.com/username/repo.git"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Must contain a <code>.mini-ci.yml</code> file at the root
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vercelToken">Vercel Token (optional)</Label>
                    <div className="relative">
                      <Input
                        id="vercelToken"
                        type={showVercel ? "text" : "password"}
                        placeholder="Enter your Vercel token for frontend deployment"
                        value={vercelToken}
                        onChange={(e) => setVercelToken(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowVercel(!showVercel)}
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-sm text-muted-foreground"
                      >
                        {showVercel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="renderToken">Render Deploy Hook URL (optional)</Label>
                    <Input
                      id="renderToken"
                      type="url"
                      placeholder="https://api.render.com/deploy/srv-..."
                      value={renderToken}
                      onChange={(e) => setRenderToken(e.target.value)}
                    />
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Deploy tokens are optional. Without them, the build will run CI steps only (no deployment).
                    </AlertDescription>
                  </Alert>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={!isFormValid || isLoading}
                    size="lg"
                  >
                    {isLoading ? 'Triggering Build...' : 'Trigger Build'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Code className="h-5 w-5 mr-2 text-accent" />
                  YAML Example
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-zinc-950 text-zinc-100 p-3 rounded text-xs font-mono overflow-auto">
{`# .mini-ci.yml
image: node:18

steps:
  - name: Install
    run: npm install
  - name: Build
    run: npm run build
  - name: Test
    run: npm test

deploy:
  frontend:
    platform: vercel
    path: ./frontend
  backend:
    platform: render
    path: ./backend`}
                </pre>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
                  What Happens
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
                  <li>Repository is cloned</li>
                  <li><code>.mini-ci.yml</code> is parsed</li>
                  <li>Build steps run in Docker</li>
                  <li>Deployment triggered (if configured)</li>
                  <li>AI analyzes failures (if any)</li>
                  <li>Results available in build detail</li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
};

export default TriggerBuild;
