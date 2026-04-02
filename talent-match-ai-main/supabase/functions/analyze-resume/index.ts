import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { resumeText, jobDescription, jobRole, fileName } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are an expert HR resume analyzer. Analyze the resume against the job description and return a JSON object with these exact fields:
- name (string): candidate's full name extracted from resume
- email (string): candidate's email extracted from resume, or "N/A"
- matchScore (number 0-100): how well the resume matches the job
- skills (string[]): all relevant skills found in the resume
- matchedSkills (string[]): skills that match the job description
- missingSkills (string[]): skills required by the job but missing from resume
- experience (string): brief experience summary e.g. "5 years in software development"
- experienceYears (number): estimated total years of experience
- education (string): highest education level
- recommendation (string): exactly one of "Selected", "Review", or "Rejected" based on match score (>=75 Selected, 50-74 Review, <50 Rejected)
- suggestions (string[]): 3-5 specific suggestions to improve this resume for the role

Be accurate and fair. Extract real data from the resume text.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Job Role: ${jobRole || "Not specified"}\n\nJob Description:\n${jobDescription}\n\nResume Text:\n${resumeText}` },
        ],
        tools: [{
          type: "function",
          function: {
            name: "analyze_resume",
            description: "Return structured resume analysis",
            parameters: {
              type: "object",
              properties: {
                name: { type: "string" },
                email: { type: "string" },
                matchScore: { type: "number" },
                skills: { type: "array", items: { type: "string" } },
                matchedSkills: { type: "array", items: { type: "string" } },
                missingSkills: { type: "array", items: { type: "string" } },
                experience: { type: "string" },
                experienceYears: { type: "number" },
                education: { type: "string" },
                recommendation: { type: "string", enum: ["Selected", "Review", "Rejected"] },
                suggestions: { type: "array", items: { type: "string" } },
              },
              required: ["name", "email", "matchScore", "skills", "matchedSkills", "missingSkills", "experience", "experienceYears", "education", "recommendation", "suggestions"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "analyze_resume" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("AI analysis failed");
    }

    const result = await response.json();
    const toolCall = result.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("No tool call in response");

    const analysis = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-resume error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
