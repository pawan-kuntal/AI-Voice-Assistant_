import React from "react";
import LiquidEther from "@/components/LiquidEther/LiquidEther";
import VoiceAssistant from "@/components/VoiceAssistant";

const Index = () => {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Full-screen background animation */}
      <div className="absolute inset-0 z-0">
        <LiquidEther
          mouseForce={20}
          cursorSize={100}
          resolution={0.5}
          colors={["#5227FF", "#FF9FFC", "#B19EEF"]}
          autoDemo={true}
          autoSpeed={0.5}
          autoIntensity={2.2}
        />
      </div>

      {/* Voice Assistant Card centered on top */}
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        <VoiceAssistant />
      </div>
    </div>
  );
};

export default Index;
