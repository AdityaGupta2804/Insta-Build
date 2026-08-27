import axios from "axios";

export const triggerBuild = async ({
  repoUrl,
  vercel_token,
  render_hook,
}: {
  repoUrl: string;
  vercel_token?: string;
  render_hook?: string;
}) => {
  const token = localStorage.getItem('instabuild_token');

  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/trigger`,
      {
        repoUrl,
        vercel_token: vercel_token || undefined,
        render_hook: render_hook || undefined,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error("Trigger build error:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Build trigger failed");
  }
};
