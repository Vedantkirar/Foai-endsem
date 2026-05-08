import { HfInference } from "@huggingface/inference";

const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;

const hf = HF_TOKEN ? new HfInference(HF_TOKEN) : null;

export const fetchISSPosition = async () => {
  try {
    const response = await fetch("http://api.open-notify.org/iss-now.json");
    const data = await response.json();
    return {
      lat: parseFloat(data.iss_position.latitude),
      lon: parseFloat(data.iss_position.longitude),
      timestamp: data.timestamp,
    };
  } catch (error) {
    console.error("Error fetching ISS position:", error);
    throw error;
  }
};

export const fetchAstronauts = async () => {
  try {
    const response = await fetch("http://api.open-notify.org/astros.json");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching astronauts:", error);
    throw error;
  }
};

export const fetchLocationName = async (lat, lon) => {
  try {
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    const data = await response.json();
    if (data && (data.city || data.locality || data.countryName)) {
      const city = data.city || data.locality;
      const country = data.countryName;
      return `${city ? city + ", " : ""}${country || "Unknown Location"}`;
    }
    return "Over the Ocean";
  } catch (error) {
    console.error("Error fetching location name:", error);
    return "Unknown Location";
  }
};

// We will fetch breaking news or general top headlines
export const fetchNews = async (query = "space OR technology") => {
  try {
    if (!NEWS_API_KEY) {
      console.warn("No News API key found, returning mock data.");
      return getMockNews();
    }
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&pageSize=10&apiKey=${NEWS_API_KEY}`
    );
    const data = await response.json();
    if (data.status === "error") {
      console.warn("News API Error:", data.message);
      return getMockNews();
    }
    return data.articles;
  } catch (error) {
    console.error("Error fetching news:", error);
    return getMockNews();
  }
};

export const fetchChatbotResponse = async (prompt, dashboardContext) => {
  if (!HF_TOKEN) {
    return "Error: Hugging Face token is missing in .env file.";
  }
  try {
    const systemPrompt = `You are a helpful AI assistant for a real-time ISS and News dashboard.
RESTRICTION: You MUST ONLY answer questions based on the following dashboard data. If the user asks something outside of this data, politely decline to answer. No guessing, no outside knowledge.

DASHBOARD DATA:
ISS Current Location: ${dashboardContext.issLocation}
ISS Current Speed: ${dashboardContext.issSpeed} km/h
People in Space: ${dashboardContext.astronautsCount}
Latest News Headlines: 
${dashboardContext.newsHeadlines.join("\\n")}
`;

    // Mistral API expects messages array.
    const response = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "mistralai/Mistral-7B-Instruct-v0.2",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ],
          max_tokens: 200,
          temperature: 0.1,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error("HF API Error Response:", errorData);
      
      // Fallback to older text generation API if chat/completions is not supported by this model endpoint
      if (response.status === 404 || response.status === 400) {
        console.log("Trying fallback to standard inference endpoint...");
        const fullPrompt = `<s>[INST] ${systemPrompt}\\n\\nUser: ${prompt} [/INST]`;
        const fallbackResponse = await fetch(
          "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${HF_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              inputs: fullPrompt,
              parameters: {
                max_new_tokens: 200,
                temperature: 0.1,
              },
            }),
          }
        );
        
        if (!fallbackResponse.ok) throw new Error("Fallback API also failed.");
        const fallbackData = await fallbackResponse.json();
        let responseText = fallbackData[0]?.generated_text || "";
        if (responseText.includes("[/INST]")) {
          responseText = responseText.split("[/INST]")[1].trim();
        }
        return responseText || "No response generated.";
      }
      
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error fetching chatbot response:", error);
    return "I'm having trouble connecting right now. Please try again later. Check the console for details.";
  }
};

function getMockNews() {
  return [
    {
      title: "SpaceX Launches New Batch of Starlink Satellites",
      source: { name: "SpaceNews" },
      author: "Jane Doe",
      publishedAt: new Date().toISOString(),
      urlToImage: "https://images.unsplash.com/photo-1517976487492-5750f3195933?q=80&w=2070&auto=format&fit=crop",
      description: "Another successful launch for SpaceX as they deploy 60 more Starlink satellites into low Earth orbit.",
      url: "#",
    },
    {
      title: "Webb Telescope Discovers Water on Distant Exoplanet",
      source: { name: "NASA" },
      author: "John Smith",
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      urlToImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=2011&auto=format&fit=crop",
      description: "The James Webb Space Telescope has detected clear signs of water vapor in the atmosphere of a gas giant exoplanet.",
      url: "#",
    },
    {
      title: "Mars Rover Finds Intriguing Organic Molecules",
      source: { name: "Science Daily" },
      author: "Alice Johnson",
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      urlToImage: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?q=80&w=1974&auto=format&fit=crop",
      description: "Curiosity rover has discovered new types of organic compounds in the Martian soil, raising questions about past life.",
      url: "#",
    },
    {
      title: "Asteroid Bennu Sample Return Mission a Success",
      source: { name: "Astronomy Magazine" },
      author: "Bob Wilson",
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      urlToImage: "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?q=80&w=2080&auto=format&fit=crop",
      description: "The OSIRIS-REx capsule has safely landed on Earth, bringing pristine samples from asteroid Bennu.",
      url: "#",
    },
    {
      title: "New AI Model Predicts Solar Flares with High Accuracy",
      source: { name: "TechCrunch" },
      author: "Eva Brown",
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      urlToImage: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=2070&auto=format&fit=crop",
      description: "Researchers have developed a deep learning model capable of forecasting dangerous solar flares days in advance.",
      url: "#",
    },
  ];
}
