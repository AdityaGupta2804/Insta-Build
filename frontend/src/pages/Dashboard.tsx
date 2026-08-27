import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Rocket,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  TrendingUp,
  Brain
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AuthenticatedLayout from '@/components/AuthenticatedLayout';

interface Build {
  _id: string;
  buildId: string;
  repoUrl: string;
  status: string;
  duration: number | null;
  createdAt: string;
  aiAnalysis?: { rootCause: string | null };
}

const Dashboard = () => {
  const { user } = useAuth();
  const [builds, setBuilds] = useState<Build[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBuilds = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('instabuild_token');
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/builds`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setBuilds(data);
        }
      } catch (error) {
        console.error('Error fetching builds:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBuilds();
  }, []);

  const totalBuilds = builds.length;
  const successfulBuilds = builds.filter(b => b.status === 'success').length;
  const failedBuilds = builds.filter(b => b.status === 'failed').length;
  const avgDuration = builds.filter(b => b.duration).length > 0
    ? Math.round(builds.filter(b => b.duration).reduce((sum, b) => sum + (b.duration || 0), 0) / builds.filter(b => b.duration).length / 1000)
    : 0;

  const recentBuilds = builds.slice(0, 5);

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success':
        return <Badge className="bg-green-500 text-white">Success</Badge>;
      case 'failed':
        return <Badge className="bg-red-500 text-white">Failed</Badge>;
      case 'running':
        return <Badge className="bg-blue-500 text-white">Running</Badge>;
      default:
        return <Badge className="bg-yellow-500 text-white">Pending</Badge>;
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <AuthenticatedLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome, {user?.name}!
          </h1>
          <p className="text-muted-foreground">
            Here's your build overview
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Builds</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoading ? '—' : totalBuilds}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Successful</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{isLoading ? '—' : successfulBuilds}</div>
              {totalBuilds > 0 && (
                <p className="text-xs text-muted-foreground">
                  {Math.round((successfulBuilds / totalBuilds) * 100)}% success rate
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Failed</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{isLoading ? '—' : failedBuilds}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? '—' : avgDuration > 0 ? `${avgDuration}s` : 'N/A'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Rocket className="h-5 w-5 mr-2 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/trigger-build">
                <Button className="w-full" size="sm">
                  Trigger New Build
                </Button>
              </Link>
              <Link to="/builds">
                <Button variant="outline" className="w-full" size="sm">
                  View All Builds
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2 text-primary" />
                AI-Powered Analysis
              </CardTitle>
              <CardDescription>
                When builds fail, AI automatically analyzes logs to identify root causes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 mt-0.5 mr-2 text-green-500 flex-shrink-0" />
                  Automatic root cause detection
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 mt-0.5 mr-2 text-green-500 flex-shrink-0" />
                  Error categorization & severity
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 mt-0.5 mr-2 text-green-500 flex-shrink-0" />
                  Suggested fixes
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Recent Builds */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Builds</CardTitle>
            <CardDescription>Your latest builds</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : recentBuilds.length > 0 ? (
              <div className="space-y-3">
                {recentBuilds.map((build) => (
                  <Link
                    key={build._id}
                    to={`/builds/${build.buildId}`}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(build.status)}
                      <div>
                        <div className="font-medium">Build #{build.buildId.slice(0, 8)}</div>
                        <div className="text-sm text-muted-foreground">
                          {build.repoUrl ? new URL(build.repoUrl).pathname.slice(1) : 'Unknown repo'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      {getStatusBadge(build.status)}
                      <span className="text-sm text-muted-foreground">
                        {formatTimeAgo(build.createdAt)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No builds yet. Trigger your first build!</p>
                <Link to="/trigger-build">
                  <Button>Trigger Build</Button>
                </Link>
              </div>
            )}

            {recentBuilds.length > 0 && (
              <div className="mt-6 text-center">
                <Link to="/builds">
                  <Button variant="outline">View All Builds</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AuthenticatedLayout>
  );
};

export default Dashboard;
