import React, { useContext, useEffect, useRef, useState } from "react";
import { UserDataContext } from "../context/UsercontextProvider";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import aiGif from "../assets/aiGif.gif";
import userGif from "../assets/userGif.gif";
import { IoMdMenu } from "react-icons/io";
import { FaSkullCrossbones } from "react-icons/fa";

const Home = () => {
  const { userData, servarurl, setUserData, getGemRes } = useContext(UserDataContext);
  const navigate = useNavigate();

  const [listening, setListening] = useState(false);
  const [userText, setUserText] = useState("");
  const [aiText, setAiText] = useState("");
  const [ham, setHam] = useState(false);

  const recognitionRef = useRef(null);
  const isRecognizingRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const synth = window.speechSynthesis;

  // ----------------- Logout -----------------
  const handleLogOut = async () => {
    try {
      await axios.get(`${servarurl}/api/auth/logout`, { withCredentials: true });
      setUserData(null);
      navigate("/signin");
    } catch (error) {
      console.error("Logout error:", error);
      setUserData(null);
    }
  };

  // ----------------- Safe Recognition Start -----------------
  const safeStartRecognition = () => {
    if (recognitionRef.current && !isRecognizingRef.current && !isSpeakingRef.current) {
      try {
        recognitionRef.current.start();
        console.log("🎤 Recognition safely restarted");
      } catch (err) {
        if (err.name !== "InvalidStateError") {
          console.error("⚠️ Recognition start failed:", err);
        }
      }
    } else {
      console.log("⏸️ Recognition already running — skipping restart");
    }
  };

  // ----------------- Speech Synthesis -----------------
  // const speak = (text) => {
  //   if (!text || !synth) return;

  //   const utterance = new SpeechSynthesisUtterance(text);
  //   utterance.lang = "hi-IN";
  //   const voices = synth.getVoices();
  //   const hindiVoice = voices.find((v) => v.lang === "hi-IN");
  //   if (hindiVoice) utterance.voice = hindiVoice;

  //   isSpeakingRef.current = true;
  //   synth.cancel(); // ensure no overlap

  //   utterance.onend = () => {
  //     console.log("🗣️ Speech finished");
  //     isSpeakingRef.current = false;
  //     setAiText("");
  //     safeStartRecognition();
  //   };

  //   utterance.onerror = (err) => console.error("Speech error:", err);
  //   synth.speak(utterance);
  // };

  const speak = (text) => {
    if (!text || !synth) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
  
    isSpeakingRef.current = true;
    synth.cancel(); // ensure no overlap

    utterance.onend = () => {
      console.log("🗣️ Speech finished");
      isSpeakingRef.current = false;
      setAiText("");
      safeStartRecognition();
    };

    utterance.onerror = (err) => console.error("Speech error:", err);
    synth.speak(utterance);
  };


  // ----------------- Handle Commands -----------------
  const handleCommand = (data) => {
    const { type, userInput, response } = data;
    const open = (url) => window.open(url, "_blank");

    switch (type) {
      case "google_search":
        open(`https://www.google.com/search?q=${encodeURIComponent(userInput)}`);
        break;
      case "calculator_open":
        open("https://www.google.com/search?q=calculator");
        break;
      case "instagram_open":
        open("https://www.instagram.com/");
        break;
      case "facebook_open":
        open("https://www.facebook.com/");
        break;
      case "weather_show":
        open("https://www.google.com/search?q=weather");
        break;
      case "youtube_search":
      case "youtube_play":
        open(`https://www.youtube.com/results?search_query=${encodeURIComponent(userInput)}`);
        break;
      default:
        console.log("Unknown command type:", type);
        break;
    }
    speak(response || "Done!");
  };

  // ----------------- Speech Recognition -----------------
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("SpeechRecognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    // ---- Recognition Events ----
    recognition.onstart = () => {
      console.log("✅ Recognition started");
      isRecognizingRef.current = true;
      setListening(true);
    };

    recognition.onend = () => {
      console.log("🛑 Recognition ended");
      isRecognizingRef.current = false;
      setListening(false);
      if (!isSpeakingRef.current) setTimeout(safeStartRecognition, 800);
    };

    recognition.onerror = (event) => {
      console.warn("⚠️ Recognition error:", event.error);
      isRecognizingRef.current = false;
      setListening(false);
      if (event.error !== "aborted" && !isSpeakingRef.current)
        setTimeout(safeStartRecognition, 1200);
    };

    recognition.onresult = async (e) => {
      const transcript = e.results[e.results.length - 1][0].transcript.trim();
      console.log("🗣️ Heard:", transcript);

      if (transcript.toLowerCase().includes(userData.assistantName.toLowerCase())) {
        recognition.stop();
        setListening(false);
        isRecognizingRef.current = false;

        setUserText(transcript);
        const data = await getGemRes(transcript);

        handleCommand(data);
        setAiText(data.response);
        setUserText("");
      }
    };

    // ---- Initial Activation (after user click) ----
    const initAudioAndMic = () => {
      const silent = new SpeechSynthesisUtterance("");
      synth.speak(silent);
      console.log("🔓 Mic initialized after user gesture");
      safeStartRecognition();
      document.removeEventListener("click", initAudioAndMic);
    };

    document.addEventListener("click", initAudioAndMic);

    // ---- Fallback Loop ----
    const fallback = setInterval(() => {
      if (!isSpeakingRef.current && !isRecognizingRef.current) {
        console.log("⏱️ Fallback restart triggered");
        safeStartRecognition();
      }
    }, 10000);

    // Cleanup
    return () => {
      recognition.stop();
      setListening(false);
      isRecognizingRef.current = false;
      clearInterval(fallback);
      document.removeEventListener("click", initAudioAndMic);
    };
  }, [userData.assistantName, getGemRes]);

  // ----------------- JSX -----------------
  return (
    <div className="w-full h-[100vh] bg-gradient-to-t from-black to-[#01012e] flex justify-center items-center flex-col gap-[15px] overflow-hidden relative">
      {/* Hamburger Menu */}
      <IoMdMenu
        onClick={() => setHam(!ham)}
        className="lg:hidden text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]"
      />

      {/* Mobile Sidebar */}
      <div
        className={`absolute top-0 w-full h-full lg:hidden bg-[#00000060] backdrop-blur-lg p-[20px] flex flex-col gap-[20px] items-start transform transition-transform duration-300 ${
          ham ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <FaSkullCrossbones
          onClick={() => setHam(!ham)}
          className="text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]"
        />

        <button
          className="min-w-[150px] bg-white h-[60px] rounded-full text-black font-semibold text-[19px] cursor-pointer"
          onClick={handleLogOut}
        >
          Log Out
        </button>

        <button
          className="min-w-[150px] bg-white h-[60px] rounded-full text-black font-semibold text-[19px] px-[20px] py-[10px] cursor-pointer"
          onClick={() => navigate("/customize")}
        >
          Customize Your Assistant
        </button>

        <div className="w-full h-[2px] bg-gray-200"></div>
        <h1 className="text-white font-semibold text-[19px]">History</h1>

        <div className="w-full h-[400px] gap-[10px] overflow-y-auto flex flex-col">
          {userData.history?.map((his, i) => (
            <span key={i} className="text-gray-200 text-[16px] truncate">
              {his}
            </span>
          ))}
        </div>
      </div>

      {/* Desktop Buttons */}
      <button
        className="hidden lg:block mt-[30px] min-w-[150px] bg-white h-[60px] rounded-full text-black font-semibold text-[19px] absolute top-[20px] right-[20px] cursor-pointer"
        onClick={handleLogOut}
      >
        Log Out
      </button>

      <button
        className="hidden lg:block mt-[30px] min-w-[150px] bg-white h-[60px] rounded-full text-black font-semibold text-[19px] absolute top-[100px] right-[20px] px-[20px] py-[10px] cursor-pointer"
        onClick={() => navigate("/customize")}
      >
        Customize Your Assistant
      </button>

      {/* Assistant Display */}
      <div className="rounded-4xl shadow-lg w-[300px] h-[400px] flex justify-center items-center overflow-hidden">
        <img src={userData?.assistantImage} className="h-full object-cover" alt="Assistant" />
      </div>

      <h1 className="text-white text-[18px] font-semibold">I'm {userData?.assistantName}</h1>

      {!aiText && <img src={userGif} alt="User" className="w-[200px]" />}
      {aiText && <img src={aiGif} alt="AI" className="w-[200px]" />}

      <h1 className="text-white text-[18px] font-semibold text-center px-[10px] break-words">
        {userText || aiText || ""}
      </h1>
    </div>
  );
};

export default Home;
