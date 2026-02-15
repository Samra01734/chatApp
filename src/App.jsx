import React, { useEffect, useRef, useState } from "react";
import { ZIM } from "zego-zim-web";

const App = () => {
  const [zimInstance, setZimInstance] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState("Samra");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const messageEndRef = useRef(null);

  const appID = 1246229353;

  // ⚠️ SAME TOKENS (unchanged)
  const tokenA =
    "04AAAAAGmSvKEADA2m3KpXwAmNX2qbQACvGDACUeLqNYK3tU7/7p6r99BNx9+A4HamerPSyhIOLlCEyl3eYybRcy5cLasS4/jdghnXfuENFqnN9NBdg8cPrR5kD3ebG713Fl0z/2oAT37YRmXirbryVgdsJrM9GMpERwpnFPksxBI/OEnH/aMjGNzZzZJsMuDrtMaGMN5J8jfWi4QUXZr5CZEm/c7XOVtxqLjSfVtXPnPqAvHVmQ4zwJOwjil16O+6AsIq1WfJAwE=";

  const tokenB =
    "04AAAAAGmSvL8ADI7cmt+CL8sjab4uIQCvyp8E5Im7B/UVpvi3dN2g4fg6az7Vu4UoZ3SXMEDS6VdtX1qKCCqyslxuvAK/0aH/7bcbIbWR/F2fr+vW/axTlz5bW8ouYyc/zdxZR74sHDXbCUGlrNGvu1+d4CyECySVUDVHxHI8ne9kHS2NxyXJZRqJJooRsXYaSWyxiK5XZT+xuILnzqJExaeJuFnuopDcUL3nCRnZk30OnZVdMW7E1Lpfhvct6PhQQKXHS28+TAE=";

  // 🔹 Initialize ZIM
  useEffect(() => {
    const instance = ZIM.create(appID);
    setZimInstance(instance);

    // Receive messages
    instance.on("peerMessageReceived", (zim, { messageList }) => {
      console.log("Received:", messageList);
      setMessages((prev) => [...prev, ...messageList]);
    });

    return () => {
      instance.destroy();
    };
  }, []);

  // 🔹 Auto Scroll
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🔹 Login
  const handleLogin = async () => {
    if (!zimInstance) return;

    const info = {
      userID: selectedUser,
      userName: selectedUser,
    };

    const loginToken =
      selectedUser === "Samra" ? tokenA : tokenB;

    try {
      await zimInstance.login(info, loginToken);
      console.log("Login successful");
      setUserInfo(info);
      setIsLoggedIn(true);
    } catch (error) {
      console.log("Login failed:", error);
      alert("Login failed! Check console.");
    }
  };

  // 🔹 Send Message (PROPER FORMAT)
  const handleSendMessage = async () => {
    if (!messageText.trim() || !zimInstance) return;

    const receiverID =
      userInfo.userID === "Samra" ? "Asfa" : "Samra";

    const textMessage = {
      type: 1,
      message: messageText,
    };

    try {
      const { message } = await zimInstance.sendMessage(
        textMessage,
        receiverID,
        0,
        { priority: 1 }
      );

      console.log("Sent:", message);

      // Show instantly
      setMessages((prev) => [...prev, message]);
      setMessageText("");

    } catch (error) {
      console.log("Send failed:", error);
      alert("Message send failed!");
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="w-full h-screen flex flex-col items-center p-6 bg-gradient-to-br from-[#141E30] via-[#243B55] to-[#0F2027]">

      <h1 className="text-white text-3xl font-bold">
        Real Time Chat App
      </h1>

      {!isLoggedIn ? (
        <div className="w-[400px] h-[300px] bg-white/10 mt-8 rounded-2xl flex flex-col items-center justify-center gap-6 border border-white/20">

          <select
            className="px-6 py-2 rounded-xl bg-gray-800 text-white"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
          >
            <option value="Samra">Samra Muqadas</option>
            <option value="Asfa">Asfa</option>
          </select>

          <button
            onClick={handleLogin}
            className="px-6 py-2 bg-white text-black rounded-xl font-semibold"
          >
            Login
          </button>
        </div>
      ) : (
        <div className="w-[850px] h-[650px] mt-8 bg-white/10 border border-white/20 rounded-2xl shadow-2xl flex flex-col p-6">

          <h2 className="text-white text-lg text-center mb-4">
            {userInfo.userName} chatting with{" "}
            {userInfo.userID === "Samra" ? "Asfa" : "Samra"}
          </h2>

          <div className="flex-1 overflow-auto space-y-3 pr-2">

            {messages.map((msg, i) => {
              const isOwn =
                msg.senderUserID === userInfo.userID;

              return (
                <div
                  key={i}
                  className={`flex ${
                    isOwn
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-2 max-w-[60%] ${
                      isOwn
                        ? "bg-green-500 rounded-2xl rounded-br-none"
                        : "bg-gray-700 rounded-2xl rounded-bl-none"
                    } text-white shadow-lg`}
                  >
                    <div>
                      {msg.message || msg.messageText}
                    </div>
                    <div className="text-[11px] text-gray-300 text-right mt-1">
                      {formatTime(msg.timestamp)}
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={messageEndRef} />
          </div>

          <div className="flex gap-3 mt-4">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 rounded-xl bg-gray-800 text-white px-4 py-2 outline-none"
              value={messageText}
              onChange={(e) =>
                setMessageText(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  handleSendMessage();
              }}
            />
            <button
              onClick={handleSendMessage}
              className="px-6 bg-white text-black rounded-xl font-semibold"
            >
              Send
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default App;
