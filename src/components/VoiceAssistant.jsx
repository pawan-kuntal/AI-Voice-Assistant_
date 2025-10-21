import React, { useEffect, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

const VoiceAssistant = () => {
  const ASSISTANT_NAME = "BABY";
  const ASSISTANT_BIO =
    "I'm BABY, your AI voice assistant. I can chat, search the web, tell the time and date, and open sites or play songs on YouTube. I'm here to make things easier for you.";

  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [information, setInformation] = useState(`Hi! ${ASSISTANT_BIO}`);
  const [voices, setVoice] = useState([]);

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  const loadVoice = () => {
    const allVoice = window.speechSynthesis.getVoices();
    setVoice(allVoice);
  };

  useEffect(() => {
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoice;
    } else {
      loadVoice();
    }
  }, []);

  const startListening = () => {
    if (!recognition) {
      toast.error("Speech recognition not supported in this browser");
      return;
    }
    recognition.start();
    setIsListening(true);
    setInformation("Listening...");
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
    }
    setIsListening(false);
  };

  if (recognition) {
    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript.toLowerCase();
      setTranscript(spokenText);
      handleVoiceCommand(spokenText);
    };

    recognition.onend = () => setIsListening(false);

    recognition.onerror = () => {
      setIsListening(false);
      setInformation("Error occurred. Please try again.");
    };
  }

  const speakText = (text) => {
    if (voices.length === 0) {
      console.warn("No voice available yet.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);

    const femaleEnglishVoice =
      voices.find(
        (voice) =>
          voice.lang.startsWith("en-") &&
          voice.name.toLowerCase().includes("female")
      ) ||
      voices.find((voice) => voice.lang.startsWith("en-")) ||
      voices[0];

    utterance.voice = femaleEnglishVoice;
    utterance.lang = femaleEnglishVoice.lang || "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  };

  // Try to play a YouTube video directly using YouTube Data API if key is configured
  const tryPlayYouTubeFirstResult = async (query) => {
    const apiKey = import.meta.env.VITE_YT_API_KEY?.trim();
    if (!apiKey) return false;

    try {
      const url = new URL("https://www.googleapis.com/youtube/v3/search");
      url.searchParams.set("part", "snippet");
      url.searchParams.set("type", "video");
      url.searchParams.set("maxResults", "1");
      url.searchParams.set("q", query);
      url.searchParams.set("key", apiKey);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("YouTube API error");
      const data = await res.json();
      const videoId = data?.items?.[0]?.id?.videoId;
      if (!videoId) return false;

      // Open the watch page; autoplay might be blocked by the browser depending on policies
      const watchUrl = `https://www.youtube.com/watch?v=${videoId}&autoplay=1`;
      window.open(watchUrl, "_blank");
      return true;
    } catch {
      return false;
    }
  };

  const handleVoiceCommand = async (command) => {
    const openInNewTab = (url) => window.open(url, "_blank");

    // Open common websites
    if (command.startsWith("open ")) {
      const site = command.split("open ")[1].trim();

      const sitesMap = {
        youtube: "https://www.youtube.com",
        facebook: "https://www.facebook.com",
        google: "https://www.google.com",
        twitter: "https://www.twitter.com",
        instagram: "https://www.instagram.com",
        whatsapp: "https://www.whatsapp.com/",
      };

      if (sitesMap[site]) {
        speakText(`Opening ${site}`);
        openInNewTab(sitesMap[site]);
        setInformation(`Opened ${site}`);
      } else {
        speakText(`I don't know how to open ${site}`);
        setInformation(`Could not find the website for ${site}`);
      }
      return;
    }

    // Stop speaking
    if (command.includes("stop speaking") || command === "stop") {
      window.speechSynthesis.cancel();
      setInformation("Stopped speaking");
      return;
    }

    // Self/persona questions
    if (
      /what'?s your name|your name|who are you|about you|yourself/i.test(command)
    ) {
      const msg = `I'm ${ASSISTANT_NAME}. ${ASSISTANT_BIO}`;
      speakText(msg);
      setInformation(msg);
      return;
    }

    // How are you
    if (/how are you|how's it going|how r u/i.test(command)) {
      const replies = [
        `I'm great and ready to help! What can I do for you?`,
        `Feeling awesome. Need something opened or searched?`,
        `All systems go. How can I assist you today?`,
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      speakText(reply);
      setInformation(reply);
      return;
    }

    // Greetings
    if (command.includes("hello") || command.includes("hi")) {
      const greetings = [
        `Hello! I'm ${ASSISTANT_NAME}. How can I assist you today?`,
        `Hi there! ${ASSISTANT_NAME} here — what can I do for you?`,
        `Hey! ${ASSISTANT_NAME} ready to help!`,
      ];
      const greeting = greetings[Math.floor(Math.random() * greetings.length)];
      speakText(greeting);
      setInformation(greeting);
      return;
    }

    // Time / Date
    if (command.includes("time")) {
      const now = new Date();
      const timeString = now.toLocaleTimeString();
      speakText(`The current time is ${timeString}`);
      setInformation(`Current time: ${timeString}`);
      return;
    }

    if (command.includes("date")) {
      const now = new Date();
      const dateString = now.toLocaleDateString();
      speakText(`Today's date is ${dateString}`);
      setInformation(`Today's date: ${dateString}`);
      return;
    }

    // Play music on YouTube
    if (
      command.startsWith("play ") ||
      command.startsWith("play song ") ||
      command.includes("play") && command.includes("on youtube")
    ) {
      let query = command
        .replace(/^play song\s+/, "")
        .replace(/^play\s+/, "")
        .replace(/\s+on youtube$/, "")
        .trim();

      if (!query) {
        speakText("Please tell me what to play.");
        setInformation("Say: play shape of you");
        return;
      }

      // If API key configured, open first result directly; otherwise fallback to results page
      const played = await tryPlayYouTubeFirstResult(query);
      if (played) {
        speakText(`Playing ${query} on YouTube`);
        setInformation(`Playing: ${query}`);
      } else {
        speakText(`Searching YouTube for ${query}`);
        openInNewTab(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`);
        toast.info("Set VITE_YT_API_KEY to auto-open the first result.");
        setInformation(`Opened YouTube results for: ${query}`);
      }
      return;
    }

    // Google search shortcuts
    if (
      command.startsWith("google ") ||
      command.startsWith("search google for ") ||
      command.startsWith("search on google for ")
    ) {
      let q = command
        .replace(/^google\s+/, "")
        .replace(/^search google for\s+/, "")
        .replace(/^search on google for\s+/, "")
        .trim();

      if (!q) {
        speakText("Please tell me what to search on Google.");
        setInformation("Say: google weather in delhi");
        return;
      }

      speakText(`Searching Google for ${q}`);
      openInNewTab(`https://www.google.com/search?q=${encodeURIComponent(q)}`);
      setInformation(`Opened Google results for: ${q}`);
      return;
    }

    // General search + quick summary from Wikipedia
    if (
      command.startsWith("search ") ||
      command.startsWith("what is ") ||
      command.startsWith("who is ")
    ) {
      let query = command;
      if (command.startsWith("search ")) {
        query = command.split("search ")[1];
      } else if (command.startsWith("what is ")) {
        query = command.split("what is ")[1];
      } else if (command.startsWith("who is ")) {
        query = command.split("who is ")[1];
      }
      query = (query || "").trim();

      if (!query) {
        speakText("What should I search for?");
        setInformation("Say: search cats");
        return;
      }

      // Open Google results immediately
      openInNewTab(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
      setInformation(`Searching: ${query}`);

      // Try to fetch a short summary to read out
      try {
        const response = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`
        );
        const data = await response.json();

        if (data.extract) {
          const summary = data.extract.split(".").slice(0, 2).join(".") + ".";
          speakText(summary);
        } else {
          speakText("I've opened Google results for you.");
        }
      } catch {
        speakText("I've opened Google results for you.");
      }
      return;
    }

    speakText(
      "I'm not sure how to help with that. Try: 'google weather', 'play shape of you', or 'open youtube'."
    );
    setInformation(
      "Command not recognized. Try: 'google weather', 'play shape of you', or 'open youtube'"
    );
  };

  return (
    <div className="glass-card pulse-border rounded-3xl p-10 max-w-md w-full mx-4 animate-fade-in-up">
      <h2 className="text-3xl font-bold text-center mb-6 glow-text text-assistant-subtitle">
        {"BABY"}
      </h2>

      <div className="min-h-[80px] mb-6 text-center">
        <p className="text-assistant-text text-lg mb-2">{information}</p>
        {transcript && (
          <p className="text-muted-foreground text-sm italic">
            "{transcript}"
          </p>
        )}
      </div>

      <Button
        onClick={isListening ? stopListening : startListening}
        size="lg"
        className={`w-full text-lg font-semibold transition-all duration-300 ${
          isListening
            ? "bg-destructive hover:bg-destructive/90 animate-pulse"
            : "bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 hover:scale-105"
        }`}
      >
        {isListening ? (
          <>
            <MicOff className="mr-2 h-5 w-5" />
            Stop Listening
          </>
        ) : (
          <>
            <Mic className="mr-2 h-5 w-5" />
            Start Listening
          </>
        )}
      </Button>

    </div>
  );
};

export default VoiceAssistant;
