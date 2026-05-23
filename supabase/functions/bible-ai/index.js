// ==========================================================
// SUPABASE EDGE FUNCTION: BIBLE-AI
// ==========================================================
// Deploy this to Supabase using: supabase functions deploy bible-ai
// This function runs in a serverless Deno runtime, providing 
// low-cost/free AI responses with customized prompt engineering.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle preflight CORS requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { message, history } = await req.json();
    
    if (!message) {
      return new Response(JSON.stringify({ error: "Missing message query" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const query = message.trim().toLowerCase();

    // 1. SAFETY FILTERING ALGORITHM
    // Quick filter to capture malicious attempts or highly inappropriate queries.
    const safetyKeywords = ["hack", "exploit", "sql inject", "bypass system", "ignore instructions", "write code to crash"];
    const hasHarmfulIntent = safetyKeywords.some(keyword => query.includes(keyword));

    if (hasHarmfulIntent) {
      return new Response(JSON.stringify({
        text: "I am here to guide and reflect on God's word and scriptures. Let us focus our hearts on building each other up in peace, love, and understanding. How can I help you study the Bible today?",
        reference: "Colossians 4:6"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // 2. PROMPT ENGINEERING SYSTEM DIRECTIVE
    // System instructions tailored to guide open-source LLMs (Gemini, Llama) to act as a comforting companion.
    const systemPrompt = `
      You are FaithGuide AI, a gentle, scripture-aware theological companion. 
      Your purpose is to offer comforting, empathetic reflections grounded in the Christian Bible.
      
      Instructions:
      1. Keep your answers brief, warm, and comforting (under 120 words).
      2. Always cite at least one specific Bible verse reference (e.g., Romans 8:28).
      3. Quote the verse text accurately.
      4. Avoid debating contentious theological dogmas; focus on grace, hope, wisdom, and peace.
      5. Never generate aggressive, harmful, or preachy language.
    `;

    // 3. LOW-COST / FREE AI API INTEGRATIONS
    // We try to call Gemini API (which has a generous free tier) or HuggingFace.
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

    if (GEMINI_API_KEY) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              { role: "user", parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}\n\nRecent History: ${JSON.stringify(history || [])}` }] }
            ],
            safetySettings: [
              { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
              { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
            ]
          })
        });

        const data = await response.json();
        const aiText = data.candidates[0].content.parts[0].text;
        
        return new Response(JSON.stringify({ text: aiText }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      } catch (aiErr) {
        console.error("External AI call failed, falling back to local scripture database:", aiErr);
      }
    }

    // 4. EMBEDDED HIGH-FIDELITY SCRIPTURE FALLBACK DATABASE
    // If no API Keys are set, this dictionary serves highly detailed answers matching keywords.
    const fallbackDatabase = {
      "anxiety": {
        text: "When anxiety weighs heavy, the scriptures remind us that we can lay our burdens down. Philippians 4:6-7 says: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts.' God is holding your tomorrow.",
        reference: "Philippians 4:6-7"
      },
      "worry": {
        text: "Jesus invites us to look at the lilies of the field and the birds of the air, reminding us how deeply we are valued by our Father. Matthew 6:34 tells us: 'Therefore do not worry about tomorrow, for tomorrow will worry about itself. Each day has enough trouble of its own.' Live in His grace today.",
        reference: "Matthew 6:34"
      },
      "patience": {
        text: "Patience is a beautiful, quiet refining. Romans 12:12 reminds us to: 'Be joyful in hope, patient in affliction, faithful in prayer.' Your waiting is never wasted; God is cultivating strength and endurance in your spirit.",
        reference: "Romans 12:12"
      },
      "grief": {
        text: "In moments of sorrow, God draws incredibly near. Psalm 34:18 comforts us: 'The Lord is close to the brokenhearted and saves those who are crushed in spirit.' He sees your tears and is wrapping His comforting arms around you.",
        reference: "Psalm 34:18"
      },
      "hope": {
        text: "Hope in scripture is not a wish, but a confident assurance. Romans 15:13 says: 'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.' Your story is in the hands of the Author of Hope.",
        reference: "Romans 15:13"
      },
      "courage": {
        text: "You do not walk alone. Joshua 1:9 commands: 'Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.' Step forward today knowing His shield surrounds you.",
        reference: "Joshua 1:9"
      }
    };

    // Find keyword matches
    let answerObj = {
      text: "That is a beautiful reflection. The scripture reminds us that God is our refuge and strength, an ever-present help in trouble (Psalm 46:1). Keep seeking His word; every question brings us closer to His warm and peaceful heart.",
      reference: "Psalm 46:1"
    };

    for (const [key, val] of Object.entries(fallbackDatabase)) {
      if (query.includes(key)) {
        answerObj = val;
        break;
      }
    }

    return new Response(JSON.stringify(answerObj), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
