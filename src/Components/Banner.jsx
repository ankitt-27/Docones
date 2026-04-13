import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router';

const Banner = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isListening, setIsListening] = useState(false);
    const navigate = useNavigate();
    const recognitionRef = useRef(null);

    // 🔍 Normal Search
    const handleSearch = () => {
        if (searchQuery.trim()) {
            navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    // 🔊 Speak Function (AI Voice)
    const speak = (text) => {
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = "en-US";
        speech.rate = 1;

        speech.onend = () => {
            // resume listening (call mode)
            if (isListening) recognitionRef.current.start();
        };

        window.speechSynthesis.speak(speech);
    };

    // 🎙️ Start Voice Call
    const startListening = () => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Your browser does not support voice recognition");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onresult = async (event) => {
            const transcript =
                event.results[event.results.length - 1][0].transcript;

            console.log("User said:", transcript);
            setSearchQuery(transcript);

            recognition.stop(); // pause while AI responds

            try {
                // 🧠 Call your backend AI
                const res = await fetch("/api/ask", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ query: transcript }),
                });

                const data = await res.json();

                speak(data.answer || "Sorry, I couldn't understand.");
            } catch (err) {
                console.error(err);
                speak("Something went wrong.");
            }
        };

        recognition.onend = () => {
            if (isListening) recognition.start(); // loop like call
        };

        recognition.start();
        recognitionRef.current = recognition;
        setIsListening(true);
    };

    // ❌ Stop Call
    const stopListening = () => {
        recognitionRef.current?.stop();
        setIsListening(false);
    };

    return (
        <div className="pb-4 px-4 sm:px-0">
            <div className="w-full sm:w-11/12 mx-auto border-2 border-white rounded-2xl sm:rounded-4xl p-6 sm:p-8 md:p-16 bg-gradient-to-b from-[#EFEFEF] to-[#FFFFFF]">
                
                <div className="max-w-4xl mx-auto text-center mb-8 sm:mb-12">
                    
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
                        Dependable Care, Backed by Trusted Professionals.
                    </h1>

                    <p className="text-gray-600 text-base sm:text-lg mb-6 sm:mb-8">
                        Talk or type to find the right doctor instantly.
                    </p>

                    {/* 🔍 Search + Voice */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2 max-w-2xl mx-auto">

                        <input
                            type="text"
                            placeholder="Search or speak..."
                            className="w-full sm:flex-1 px-4 sm:px-6 py-3 rounded-full border border-gray-300 focus:outline-none focus:border-blue-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />

                        <button
                            onClick={handleSearch}
                            className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700"
                        >
                            Search
                        </button>

                        {/* 🎙️ Start Call */}
                        {!isListening && (
                            <button
                                onClick={startListening}
                                className="px-4 py-3 bg-green-600 text-white rounded-full hover:bg-green-700"
                            >
                                🎙️ Call
                            </button>
                        )}

                        {/* ❌ End Call */}
                        {isListening && (
                            <button
                                onClick={stopListening}
                                className="px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 animate-pulse"
                            >
                                ❌ End
                            </button>
                        )}
                    </div>

                    {/* 🔴 Status */}
                    {isListening && (
                        <p className="mt-4 text-green-600 font-medium">
                            Listening... Speak now
                        </p>
                    )}
                </div>

                {/* Images */}
                <div className="flex flex-col md:flex-row justify-center gap-4 sm:gap-6">
                    <img
                        src="https://i.postimg.cc/xTdKtT2j/banner-img-1.png"
                        alt="Doctor"
                        className="w-full md:w-[400px] h-[250px] rounded-2xl shadow-lg object-cover"
                    />
                    <img
                        src="https://i.postimg.cc/vHrsShYz/istockphoto-1342134434-1024x1024.jpg"
                        alt="Medical Professional"
                        className="hidden md:block w-[400px] h-[250px] rounded-2xl shadow-lg object-cover"
                    />
                </div>
            </div>
        </div>
    );
};

export default Banner;