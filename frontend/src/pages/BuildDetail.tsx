import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Brain,
  AlertTriangle,
  Download,
  ExternalLink
} from 'lucide-react';
import AuthenticatedLayout from '@/components/AuthenticatedLayout';

interface BuildDetail {
  buildId: string;
  repoUrl: string;
  status: { status: string; steps: Record<string, string> };
  logs: string;
  aiAnalysis: {
    rootCause: string | null;
    severity: string | null;
    suggestedFix: string | null;
    errorCategory: string | null;
    analyzedAt: string | null;
  } | null;
  deploymentUrls: { frontend: string | null; backend: string | null };
  duration: number | null;
  createdAt: string;
  completedAt: string | null;
}

const BuildDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [build, setBuild] = useState<BuildDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [streamedLogs, setStreamedLogs] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<BuildDetail['aiAnalysis']>(null);
  const logRef = useRef<HTMLPreElement>(null);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('instabuild_token');

  useEffect(() => {
    fetchBuild();
  }, [id]);

  const fetchBuild = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/builds/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch build');
      const data = await res.json();
      setBuild(data);
      setStreamedLogs(data.logs || '');
      setAnalysis(data.aiAnalysis);

      if (data.status?.status === 'RUNNING' || data.status?.status === 'running') {
        startStreaming();
      }
    } catch (error) {
      console.error('Error fetching build:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const startStreaming = () => {
    setIsStreaming(true);
    const eventSource = new EventSource(`${apiUrl}/api/builds/${id}/stream`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'log') {
        setStreamedLogs(prev => prev + data.content);
      } else if (data.type === 'complete') {
        setIsStreaming(false);
        eventSource.close();
        fetchBuild();
      }
    };

    eventSource.onerror = () => {
      setIsStreaming(false);
      eventSource.close();
    };
  };

  const triggerAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch(`${apiUrl}/api/builds/${id}/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAnalysis({
        rootCause: data.analysis?.root_cause || data.analysis?.rootCause || null,
        severity: data.analysis?.severity || null,
        suggestedFix: data.analysis?.suggested_fix || data.analysis?.suggestedFix || null,
        errorCategory: data.analysis?.error_category || data.analysis?.errorCategory || null,
        analyzedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [streamedLogs]);

  const getStatusBadge = (status: string) => {
    const s = status?.toLowerCase();
    switch (s) {
      case 'success':
        return <Badge className="bg-green-500 text-white"><CheckCircle className="h-3 w-3 mr-1" />Success</Badge>;
      case 'failed':
        return <Badge className="bg-red-500 text-white"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      case 'running':
        return <Badge className="bg-blue-500 text-white"><RefreshCw className="h-3 w-3 mr-1 animate-spin" />Running</Badge>;
      case 'timeout':
        return <Badge className="bg-orange-500 text-white"><Clock className="h-3 w-3 mr-1" />Timeout</Badge>;
      default:
        return <Badge className="bg-yellow-500 text-white"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    }
  };

  const getSeverityBadge = (severity: string | null) => {
    switch (severity) {
      case 'critical': return <Badge className="bg-red-600 text-white">Critical</Badge>;
      case 'high': return <Badge className="bg-red-500 text-white">High</Badge>;
      case 'medium': return <Badge className="bg-yellow-500 text-white">Medium</Badge>;
      case 'low': return <Badge className="bg-green-500 text-white">Low</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const formatDuration = (ms: number | null) => {
    if (!ms) return '—';
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
  };

  if (isLoading) {
    return (
      <AuthenticatedLayout>
        <div className="flex justify-center items-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AuthenticatedLayout>
    );
  }

  if (!build) {
    return (
      <AuthenticatedLayout>
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Build not found.</p>
          <Link to="/builds"><Button variant="outline" className="mt-4">Back to Builds</Button></Link>
        </div>
      </AuthenticatedLayout>
    );
  }

  const buildStatus = build.status?.status || 'pending';

  return (
    <AuthenticatedLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link to="/builds" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to All Builds
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Build #{build.buildId.slice(0, 8)}</h1>
              <p className="text-sm text-muted-foreground mt-1">{build.repoUrl}</p>
            </div>
            <div className="flex items-center space-x-3">
              {getStatusBadge(buildStatus)}
              <span className="text-sm text-muted-foreground">
                {formatDuration(build.duration)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content: logs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Build Steps */}
            {build.status?.steps && Object.keys(build.status.steps).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Pipeline Steps</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(build.status.steps).map(([name, status]) => (
                      <div key={name} className="flex items-center justify-between p-2 rounded bg-muted/50">
                        <span className="text-sm font-medium">{name}</span>
                        {getStatusBadge(status)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Logs */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Build Logs</CardTitle>
                  <div className="flex items-center space-x-2">
                    {isStreaming && (
                      <Badge variant="outline" className="animate-pulse">
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />Live
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`${apiUrl}/api/logs/${build.buildId}/download`, '_blank')}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <pre
                  ref={logRef}
                  className="bg-zinc-950 text-zinc-100 p-4 rounded-lg text-xs font-mono overflow-auto max-h-[500px] whitespace-pre-wrap"
                >
                  {streamedLogs || 'No logs available yet...'}
                </pre>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Build Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Build Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  {getStatusBadge(buildStatus)}
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span>{formatDuration(build.duration)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Started</span>
                  <span>{new Date(build.createdAt).toLocaleString()}</span>
                </div>
                {build.completedAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Completed</span>
                    <span>{new Date(build.completedAt).toLocaleString()}</span>
                  </div>
                )}
                {build.deploymentUrls?.frontend && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Frontend URL</span>
                    <a href={build.deploymentUrls.frontend} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center">
                      Visit <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                )}
                {build.deploymentUrls?.backend && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Backend URL</span>
                    <a href={build.deploymentUrls.backend} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center">
                      Visit <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Analysis */}
            <Card className={analysis?.rootCause ? 'border-primary/30' : ''}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Brain className="h-5 w-5 mr-2 text-primary" />
                  AI Analysis
                </CardTitle>
                <CardDescription>
                  AI-powered root cause analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analysis?.rootCause ? (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-muted-foreground uppercase">Severity</span>
                        {getSeverityBadge(analysis.severity)}
                      </div>
                    </div>
                    {analysis.errorCategory && (
                      <div>
                        <span className="text-xs font-medium text-muted-foreground uppercase">Category</span>
                        <p className="text-sm mt-1">
                          <Badge variant="outline">{analysis.errorCategory.replace(/_/g, ' ')}</Badge>
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="text-xs font-medium text-muted-foreground uppercase">Root Cause</span>
                      <p className="text-sm mt-1 p-3 bg-muted rounded-md">{analysis.rootCause}</p>
                    </div>
                    {analysis.suggestedFix && (
                      <div>
                        <span className="text-xs font-medium text-muted-foreground uppercase">Suggested Fix</span>
                        <p className="text-sm mt-1 p-3 bg-green-50 dark:bg-green-950/20 rounded-md border border-green-200 dark:border-green-800">
                          {analysis.suggestedFix}
                        </p>
                      </div>
                    )}
                    {analysis.analyzedAt && (
                      <p className="text-xs text-muted-foreground">
                        Analyzed {new Date(analysis.analyzedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    {buildStatus === 'failed' || buildStatus === 'FAILED' ? (
                      <>
                        <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground mb-3">
                          Build failed. Run AI analysis to identify the root cause.
                        </p>
                        <Button
                          onClick={triggerAnalysis}
                          disabled={isAnalyzing}
                          className="w-full"
                        >
                          {isAnalyzing ? (
                            <>
                              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <Brain className="h-4 w-4 mr-2" />
                              Analyze with AI
                            </>
                          )}
                        </Button>
                      </>
                    ) : buildStatus === 'success' || buildStatus === 'SUCCESS' ? (
                      <p className="text-sm text-muted-foreground">
                        <CheckCircle className="h-5 w-5 text-green-500 mx-auto mb-2" />
                        Build succeeded. No analysis needed.
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Analysis available after build completes.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
};

export default BuildDetailPage;
