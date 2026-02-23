// 'use client';
// import Image from "next/image";
// import { useState, useRef, useEffect } from 'react';
// import { Camera, Video, Download, Play, Square, Trash2 } from 'lucide-react';


// export default function Home() {
//   const [selectedVideo, setSelectedVideo] = useState(null);
//   const [isRecording, setIsRecording] = useState(false);
//   const [recordings, setRecordings] = useState([]);
//   const [cameraEnabled, setCameraEnabled] = useState(false);
//   const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  
//   const videoRef = useRef(null);
//   const cameraRef = useRef(null);
//   const mediaRecorderRef = useRef(null);
//   const chunksRef = useRef([]);
//   const iframeRef = useRef(null);

//   // Sample videos for kids
//   const videos = [
//     { id: 1, title: "ABC Song", thumbnail: "🎵", url: "https://www.youtube.com/embed/hq3yfQnllfQ" },
//     { id: 2, title: "Colors Song", thumbnail: "🌈", url: "https://www.youtube.com/embed/tRNy2i75tCc" },
//     { id: 3, title: "Numbers 1-10", thumbnail: "🔢", url: "https://www.youtube.com/embed/D0Ajq682yrA" },
//     { id: 4, title: "Animal Sounds", thumbnail: "🐶", url: "https://www.youtube.com/embed/FCkvi16gLy4" },
//   ];

//   useEffect(() => {
//     return () => {
//       if (cameraRef.current && cameraRef.current.srcObject) {
//         cameraRef.current.srcObject.getTracks().forEach(track => track.stop());
//       }
//     };
//   }, []);

//   // Load recordings from storage on mount
//   useEffect(() => {
//     loadRecordings();
//   }, []);

//   // Auto-start camera and recording when video is selected
//   useEffect(() => {
//     if (selectedVideo && !cameraEnabled) {
//       startCamera().then(() => {
//         // Small delay to ensure camera is ready
//         setTimeout(() => {
//           startRecording();
//         }, 1000);
//       });
//     } else if (selectedVideo && cameraEnabled && !isRecording) {
//       startRecording();
//     }
//   }, [selectedVideo]);

//   const loadRecordings = async () => {
//     try {
//       const keys = await window.storage.list('recording:');
//       if (keys && keys.keys) {
//         const loadedRecordings = [];
//         for (const key of keys.keys) {
//           const result = await window.storage.get(key);
//           if (result) {
//             const data = JSON.parse(result.value);
//             loadedRecordings.push(data);
//           }
//         }
//         setRecordings(loadedRecordings.sort((a, b) => b.id - a.id));
//       }
//     } catch (err) {
//       console.log('No previous recordings found');
//     }
//   };

//   const saveRecording = async (recording) => {
//     try {
//       // Convert blob to base64 for storage
//       const reader = new FileReader();
//       reader.onloadend = async () => {
//         const base64data = reader.result;
//         const recordingData = {
//           id: recording.id,
//           base64: base64data,
//           timestamp: recording.timestamp,
//           videoTitle: recording.videoTitle
//         };
//         await window.storage.set(`recording:${recording.id}`, JSON.stringify(recordingData));
//       };
//       reader.readAsDataURL(recording.blob);
//     } catch (err) {
//       console.error('Failed to save recording:', err);
//     }
//   };

//   const startCamera = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ 
//         video: true, 
//         audio: true 
//       });
//       if (cameraRef.current) {
//         cameraRef.current.srcObject = stream;
//         setCameraEnabled(true);
//       }
//       return true;
//     } catch (err) {
//       alert('Camera access denied. Please allow camera access to record.');
//       console.error('Camera error:', err);
//       return false;
//     }
//   };

//   const stopCamera = () => {
//     if (cameraRef.current && cameraRef.current.srcObject) {
//       cameraRef.current.srcObject.getTracks().forEach(track => track.stop());
//       cameraRef.current.srcObject = null;
//       setCameraEnabled(false);
//     }
//   };

//   const startRecording = () => {
//   if (!cameraRef.current || !cameraRef.current.srcObject) {
//     return;
//   }

//   const stream = cameraRef.current.srcObject;
//   mediaRecorderRef.current = new MediaRecorder(stream);
//   chunksRef.current = [];

//   mediaRecorderRef.current.ondataavailable = (e) => {
//     if (e.data.size > 0) {
//       chunksRef.current.push(e.data);
//     }
//   };

//   mediaRecorderRef.current.start();
//   setIsRecording(true);
// };

// const stopRecording = () => {
//   if (mediaRecorderRef.current && isRecording) {
//     mediaRecorderRef.current.onstop = async () => {
//       const blob = new Blob(chunksRef.current, { type: 'video/webm' });
//       const url = URL.createObjectURL(blob);
//       const timestamp = new Date().toLocaleString();
//       const recordingId = Date.now();
      
//       const newRecording = { 
//         id: recordingId, 
//         url, 
//         blob,
//         timestamp,
//         videoTitle: selectedVideo?.title || 'No video selected'
//       };
      
//       setRecordings(prev => [newRecording, ...prev]);
//       saveRecording(newRecording);
      
//       // Send to API
//       await sendVideoToAPI(blob);
//     };
    
//     mediaRecorderRef.current.stop();
//     setIsRecording(false);
//   }
// };

// const [isUploading, setIsUploading] = useState(false);

// const sendVideoToAPI = async (videoBlob) => {
//   setIsUploading(true);
//   try {
//     const formData = new FormData();
//     formData.append('video', videoBlob, 'recording.webm');
    
//     const response = await fetch('http://localhost:8000/api/analyze-video/', {
//       method: 'POST',
//       body: formData,
//     });
    
//     if (response.ok) {
//       const result = await response.json();
//       console.log('Video sent successfully:', result);
//       alert('Video sent to API successfully!');
//     } else {
//       console.error('Failed to send video:', response.statusText);
//       alert('Failed to send video to API');
//     }
//   } catch (error) {
//     console.error('Error sending video:', error);
//     alert('Error sending video to API: ' + error.message);
//   } finally {
//     setIsUploading(false);
//   }
// };

//   const downloadRecording = (recording) => {
//     const a = document.createElement('a');
//     a.href = recording.url;
//     a.download = `recording-${recording.id}.webm`;
//     a.click();
//   };

//   const deleteRecording = async (id) => {
//     try {
//       await window.storage.delete(`recording:${id}`);
//       setRecordings(prev => prev.filter(r => r.id !== id));
//     } catch (err) {
//       console.error('Failed to delete recording:', err);
//       setRecordings(prev => prev.filter(r => r.id !== id));
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-300 to-blue-300 p-4">
//       <div className="max-w-7xl mx-auto">
//         <h1 className="text-4xl font-bold text-white text-center mb-8 drop-shadow-lg">
//           🎬 Kid's Video Player & Recorder
//         </h1>

//         <div className="grid md:grid-cols-2 gap-6 mb-8">
//           {/* Video Selection */}
//           <div className="bg-white rounded-2xl shadow-xl p-6">
//             <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
//               <Video size={28} />
//               Choose a Video
//             </h2>
//             <div className="grid grid-cols-2 gap-4">
//               {videos.map(video => (
//                 <button
//                   key={video.id}
//                   onClick={() => setSelectedVideo(video)}
//                   className={`p-4 rounded-xl border-4 transition-all ${
//                     selectedVideo?.id === video.id
//                       ? 'border-purple-500 bg-purple-50 scale-105'
//                       : 'border-gray-200 hover:border-purple-300'
//                   }`}
//                 >
//                   <div className="text-5xl mb-2">{video.thumbnail}</div>
//                   <div className="text-sm font-semibold text-gray-700">{video.title}</div>
//                 </button>
//               ))}
//             </div>

//             {selectedVideo && (
//               <div className="mt-6">
//                 <h3 className="font-bold text-lg mb-2 text-gray-700">Now Playing: {selectedVideo.title}</h3>
//                 <div className="relative">
//                   <iframe
//                     ref={iframeRef}
//                     src={`${selectedVideo.url}?autoplay=1&enablejsapi=1`}
//                     className="w-full h-64 rounded-lg"
//                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                     allowFullScreen
//                   />
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Camera & Recording */}
//           <div className="bg-white rounded-2xl shadow-xl p-6">
//             <h2 className="text-2xl font-bold text-pink-600 mb-4 flex items-center gap-2">
//               <Camera size={28} />
//               Camera
//             </h2>

//             <div className="bg-gray-900 rounded-lg mb-4 overflow-hidden relative" style={{ height: '300px' }}>
//               <video
//                 ref={cameraRef}
//                 autoPlay
//                 muted
//                 playsInline
//                 className="w-full h-full object-cover"
//               />
//               {isRecording && (
//                 <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full flex items-center gap-2 animate-pulse">
//                   <div className="w-3 h-3 bg-white rounded-full"></div>
//                   REC
//                 </div>
//               )}
//             </div>

//             <div className="flex gap-3 flex-wrap">
//               {!cameraEnabled ? (
//                 <button
//                   onClick={startCamera}
//                   className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
//                 >
//                   <Camera size={20} />
//                   Enable Camera
//                 </button>
//               ) : (
//                 <button
//                   onClick={stopCamera}
//                   className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
//                 >
//                   <Camera size={20} />
//                   Disable Camera
//                 </button>
//               )}

//               {!isRecording ? (
//                 <button
//                   onClick={startRecording}
//                   disabled={!cameraEnabled}
//                   className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
//                 >
//                   <Play size={20} />
//                   Manual Start
//                 </button>
//               ) : (
//                 <button
//                   onClick={stopRecording}
//                   className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors animate-pulse"
//                 >
//                   <Square size={20} />
//                   Stop Recording
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Saved Recordings */}
//         {recordings.length > 0 && (
//           <div className="bg-white rounded-2xl shadow-xl p-6">
//             <h2 className="text-2xl font-bold text-blue-600 mb-4">
//               💾 Saved Recordings ({recordings.length})
//             </h2>
//             <div className="grid md:grid-cols-3 gap-4">
//               {recordings.map(recording => (
//                 <div key={recording.id} className="border-2 border-gray-200 rounded-lg p-4">
//                   <video
//                     src={recording.url}
//                     controls
//                     className="w-full h-40 bg-black rounded mb-2"
//                   />
//                   <p className="text-xs text-gray-500 mb-1">{recording.timestamp}</p>
//                   <p className="text-sm font-semibold text-gray-700 mb-2">
//                     Watching: {recording.videoTitle}
//                   </p>
//                   <div className="flex gap-2">
//                     <button
//                       onClick={() => downloadRecording(recording)}
//                       className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded flex items-center justify-center gap-1 text-sm"
//                     >
//                       <Download size={16} />
//                       Download
//                     </button>
//                     <button
//                       onClick={() => deleteRecording(recording.id)}
//                       className="bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded flex items-center justify-center"
//                     >
//                       <Trash2 size={16} />
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
'use client';
import Image from "next/image";
import { useState, useRef, useEffect } from 'react';
import { Camera, Video, Download, Play, Square, Trash2, ThumbsUp, ThumbsDown } from 'lucide-react';

export default function Home() {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [recommendedVideo, setRecommendedVideo] = useState(null);
  const [sentimentResult, setSentimentResult] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [recordingTimer, setRecordingTimer] = useState(null);
  
  const cameraRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const playerRef = useRef(null);
  const recordingTimeoutRef = useRef(null);

  // Catégories de vidéos avec icônes et vidéos
  const videoCategories = {
    abc: {
      name: "ABC Songs",
      icon: "🎵",
      videos: [
        { id: 'abc1', title: "ABC Song Classic", url: "https://www.youtube.com/embed/hq3yfQnllfQ" },
        { id: 'abc2', title: "Phonics Song", url: "https://www.youtube.com/embed/BELlZKpi1Zs" },
        { id: 'abc3', title: "ABC Alphabet Song", url: "https://www.youtube.com/embed/36IBDpTRVNE" },
        { id: 'abc4', title: "Learn ABC", url: "https://www.youtube.com/embed/75p-N9YKqNo" }
      ]
    },
    colors: {
      name: "Colors",
      icon: "🌈",
      videos: [
        { id: 'color1', title: "Colors Song", url: "https://www.youtube.com/embed/tRNy2i75tCc" },
        { id: 'color2', title: "Learn Colors", url: "https://www.youtube.com/embed/tkpfg-1FJLU" },
        { id: 'color3', title: "Color Train", url: "https://www.youtube.com/embed/rg0CWg7xO0w" },
        { id: 'color4', title: "Rainbow Colors", url: "https://www.youtube.com/embed/Oy4gviweWLo" }
      ]
    },
    numbers: {
      name: "Numbers",
      icon: "🔢",
      videos: [
        { id: 'num1', title: "Numbers 1-10", url: "https://www.youtube.com/embed/D0Ajq682yrA" },
        { id: 'num2', title: "Count to 20", url: "https://www.youtube.com/embed/0TgLtF3PMOc" },
        { id: 'num3', title: "Number Song", url: "https://www.youtube.com/embed/DR-cfDsHCGA" },
        { id: 'num4', title: "Learn Numbers", url: "https://www.youtube.com/embed/Yt8GFgxlITs" }
      ]
    },
    animals: {
      name: "Animals",
      icon: "🐶",
      videos: [
        { id: 'animal1', title: "Animal Sounds", url: "https://www.youtube.com/embed/FCkvi16gLy4" },
        { id: 'animal2', title: "Farm Animals", url: "https://www.youtube.com/embed/OwRmivbNgIk" },
        { id: 'animal3', title: "Wild Animals", url: "https://www.youtube.com/embed/ws5v44FXct8" },
        { id: 'animal4', title: "Pet Animals", url: "https://www.youtube.com/embed/gMLXFEJGZDI" }
      ]
    }
  };

  useEffect(() => {
    return () => {
      if (cameraRef.current && cameraRef.current.srcObject) {
        cameraRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      if (recordingTimeoutRef.current) {
        clearTimeout(recordingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    loadRecordings();
  }, []);

  // Charger l'API YouTube
  useEffect(() => {
    const tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    window.onYouTubeIframeAPIReady = () => {
      console.log('YouTube API ready');
    };
  }, []);

  // Créer le player YouTube quand la vidéo change
  useEffect(() => {
    if (selectedVideo && window.YT) {
      if (playerRef.current) {
        playerRef.current.destroy();
      }

      playerRef.current = new window.YT.Player('youtube-player', {
        events: {
          'onStateChange': onPlayerStateChange
        }
      });
    }
  }, [selectedVideo]);

  const onPlayerStateChange = (event) => {
  if (event.data === 1) { // ▶️ Video playing

    // 🔴 START RECORD AUTOMATICALLY (if camera stream is available)
    if (!isRecording && cameraRef.current?.srcObject) {
      startRecording();
    }

    // ▶️ Si c'était en pause → reprendre
    if (isPaused && mediaRecorderRef.current) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }

  } else if (event.data === 2) { // ⏸️ Video paused

    if (
      isRecording &&
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }

  }
};


  // Fonction pour sélectionner une vidéo aléatoire d'une catégorie
  const selectRandomVideoFromCategory = (categoryKey) => {
    const category = videoCategories[categoryKey];
    const videos = category.videos;
    const randomVideo = videos[Math.floor(Math.random() * videos.length)];
    
    // Ajouter les infos de catégorie à la vidéo
    const videoWithCategory = {
      ...randomVideo,
      category: categoryKey,
      categoryIcon: category.icon
    };
    
    setSelectedVideo(videoWithCategory);
  };

  const loadRecordings = async () => {
    try {
      const keys = await window.storage.list('recording:');
      if (keys && keys.keys) {
        const loadedRecordings = [];
        for (const key of keys.keys) {
          const result = await window.storage.get(key);
          if (result) {
            const data = JSON.parse(result.value);
            loadedRecordings.push(data);
          }
        }
        setRecordings(loadedRecordings.sort((a, b) => b.id - a.id));
      }
    } catch (err) {
      console.log('No previous recordings found');
    }
  };

  const saveRecording = async (recording) => {
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64data = reader.result;
        const recordingData = {
          id: recording.id,
          base64: base64data,
          timestamp: recording.timestamp,
          videoTitle: recording.videoTitle,
          videoId: recording.videoId,
          category: recording.category
        };
        await window.storage.set(`recording:${recording.id}`, JSON.stringify(recordingData));
      };
      reader.readAsDataURL(recording.blob);
    } catch (err) {
      console.error('Failed to save recording:', err);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      if (cameraRef.current) {
        cameraRef.current.srcObject = stream;
      }
      return true;
    } catch (err) {
      alert('Camera access denied. Please allow camera access to record.');
      console.error('Camera error:', err);
      return false;
    }
  };

  // Enable camera automatically on page load
  useEffect(() => {
    startCamera();
  }, []);

  const startRecording = () => {
  const stream = cameraRef.current?.srcObject;

  // 🚫 No camera
  if (!stream) {
    console.log("No camera stream");
    return;
  }

  // 🚫 Prevent multiple recordings
  if (
    mediaRecorderRef.current &&
    mediaRecorderRef.current.state === "recording"
  ) {
    console.log("Already recording");
    return;
  }

  try {
    // 🎥 Create recorder
    mediaRecorderRef.current = new MediaRecorder(stream, {
      mimeType: "video/webm"
    });

    chunksRef.current = [];

    // 📦 Collect chunks
    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    // ✅ When recording fully stops
    mediaRecorderRef.current.onstop = async () => {
      console.log("Recording fully stopped");

      const blob = new Blob(chunksRef.current, {
        type: "video/webm",
      });

      const url = URL.createObjectURL(blob);

      const recordingId = Date.now();

      const newRecording = {
        id: recordingId,
        url,
        blob,
        timestamp: new Date().toLocaleString(),
        videoTitle: selectedVideo?.title || "No video selected",
        videoId: selectedVideo?.id || null,
        category: selectedVideo?.category || null,
      };

      // 💾 Save locally
      setRecordings((prev) => [newRecording, ...prev]);
      await saveRecording(newRecording);

      // 🚀 Send to API AFTER blob is ready
      await sendVideoToAPI(blob, selectedVideo);

      // cleanup
      chunksRef.current = [];
    };

    // 🔴 Start recording
    mediaRecorderRef.current.start();
    setIsRecording(true);
    setIsPaused(false);

    console.log("Recording started");

    // 🧹 Clear old timer
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
    }

    // ⏱ Auto-stop after 20s
    recordingTimeoutRef.current = setTimeout(() => {
      console.log("Auto stop at 20s");
      stopRecording();
    }, 20000);

  } catch (error) {
    console.error("Recording error:", error);
  }
};




  const stopRecording = () => {
  if (recordingTimeoutRef.current) {
    clearTimeout(recordingTimeoutRef.current);
    recordingTimeoutRef.current = null;
  }

  const recorder = mediaRecorderRef.current;

  if (!recorder) return;

  if (recorder.state === "inactive") return;

  recorder.stop();

  setIsRecording(false);
  setIsPaused(false);
};


  const getVideoCategory = (videoId) => {
    for (const [categoryKey, categoryData] of Object.entries(videoCategories)) {
      if (categoryData.videos.some(v => v.id === videoId)) {
        return categoryKey;
      }
    }
    return null;
  };

  const getRandomVideoFromCategory = (categoryKey) => {
    const videos = videoCategories[categoryKey].videos;
    const randomVideo = videos[Math.floor(Math.random() * videos.length)];
    return {
      ...randomVideo,
      category: categoryKey,
      categoryIcon: videoCategories[categoryKey].icon
    };
  };

  const getRandomVideoFromDifferentCategory = (currentVideoId) => {
    const currentCategory = getVideoCategory(currentVideoId);
    const otherCategories = Object.keys(videoCategories).filter(cat => cat !== currentCategory);
    const randomCategoryKey = otherCategories[Math.floor(Math.random() * otherCategories.length)];
    return getRandomVideoFromCategory(randomCategoryKey);
  };

  const sendVideoToAPI = async (videoBlob, currentVideo) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('video', videoBlob, 'recording.webm');
      
      const response = await fetch('http://localhost:8000/api/analyze-video/', {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('Video sent successfully:', result);
        
        const sentiment = result.sentiment_analysis;
        setSentimentResult(sentiment);
        
        let recommended;
        if (sentiment.prediction === 0) {
          recommended = getRandomVideoFromDifferentCategory(currentVideo.id);
          console.log('Sentiment négatif, nouvelle catégorie suggérée');
        } else {
          const category = getVideoCategory(currentVideo.id);
          recommended = getRandomVideoFromCategory(category);
          console.log('Sentiment positif, même catégorie suggérée');
        }
        
        setRecommendedVideo(recommended);
        
      } else {
        console.error('Failed to send video:', response.statusText);
        alert('Failed to send video to API');
      }
    } catch (error) {
      console.error('Error sending video:', error);
      alert('Error sending video to API: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const downloadRecording = (recording) => {
    const a = document.createElement('a');
    a.href = recording.url;
    a.download = `recording-${recording.id}.webm`;
    a.click();
  };

  const deleteRecording = async (id) => {
    try {
      await window.storage.delete(`recording:${id}`);
      setRecordings(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Failed to delete recording:', err);
      setRecordings(prev => prev.filter(r => r.id !== id));
    }
  };

  const acceptRecommendation = () => {
    if (recommendedVideo) {
      setSelectedVideo(recommendedVideo);
      setRecommendedVideo(null);
      setSentimentResult(null);
    }
  };

  const rejectRecommendation = () => {
    setRecommendedVideo(null);
    setSentimentResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-300 to-blue-300 p-4">
      <div className="max-w-7xl mx-auto">
        

        {/* Recommandation Modal */}
        {recommendedVideo && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
              <h2 className="text-3xl font-bold text-center mb-4">
                {sentimentResult?.prediction === 0 ? '😢 Try Something New!' : '😊 You Loved It!'}
              </h2>
              
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-6 mb-6">
                <div className="text-6xl text-center mb-3">{recommendedVideo.categoryIcon}</div>
                <h3 className="text-xl font-bold text-center text-gray-800">{recommendedVideo.title}</h3>
                <p className="text-center text-sm text-gray-600 mt-2">
                  {sentimentResult?.prediction === 0 
                    ? "Let's try a different type of video!" 
                    : "Here's another one you might enjoy!"}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={acceptRecommendation}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105"
                >
                  <ThumbsUp size={24} />
                  Yes, Play It!
                </button>
                <button
                  onClick={rejectRecommendation}
                  className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105"
                >
                  <ThumbsDown size={24} />
                  No Thanks
                </button>
              </div>

              {sentimentResult && (
                <div className="mt-4 text-xs text-gray-500 text-center">
                  Confidence: {(sentimentResult.confidence * 100).toFixed(1)}%
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Video Selection - Catégories */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
              <Video size={28} />
              Choose a Category
            </h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              {Object.entries(videoCategories).map(([categoryKey, categoryData]) => (
                <button
                  key={categoryKey}
                  onClick={() => selectRandomVideoFromCategory(categoryKey)}
                  className={`p-6 rounded-xl border-4 transition-all transform hover:scale-105 ${
                    selectedVideo?.category === categoryKey
                      ? 'border-purple-500 bg-purple-50 scale-105 shadow-lg'
                      : 'border-gray-200 hover:border-purple-300 hover:shadow-md'
                  }`}
                >
                  <div className="text-6xl mb-3 text-center">{categoryData.icon}</div>
                  <div className="text-lg font-bold text-gray-700 text-center">{categoryData.name}</div>
                  <div className="text-xs text-gray-500 text-center mt-1">
                    {categoryData.videos.length} videos
                  </div>
                </button>
              ))}
            </div>

            {selectedVideo && (
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-3xl">{selectedVideo.categoryIcon}</span>
                  <h3 className="font-bold text-lg text-gray-700">
                    Now Playing: {selectedVideo.title}
                  </h3>
                </div>
                <div className="relative">
                  <iframe
                    id="youtube-player"
                    src={`${selectedVideo.url}?autoplay=1&enablejsapi=1`}
                    className="w-full h-64 rounded-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2 text-center">
                  🎲 Click the category again for a different video!
                </p>
              </div>
            )}
          </div>

          {/* Camera & Recording */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-pink-600 mb-4 flex items-center gap-2">
              <Camera size={28} />
              Camera (20 seconds recording)
            </h2>

            <div className="bg-gray-900 rounded-lg mb-4 overflow-hidden relative" style={{ height: '300px' }}>
              <video
                ref={cameraRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              {isRecording && !isPaused && (
                <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full flex items-center gap-2 animate-pulse">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                  REC
                </div>
              )}
              {isPaused && (
                <div className="absolute top-4 right-4 bg-yellow-500 text-white px-3 py-1 rounded-full flex items-center gap-2">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                  PAUSED
                </div>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
                  <div className="text-white text-lg font-bold">
                    Analyzing... 🤖
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 flex-wrap">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Play size={20} />
                  Start Recording (20s)
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors animate-pulse"
                >
                  <Square size={20} />
                  Stop Recording
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Saved Recordings */}
        {recordings.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-blue-600 mb-4">
              💾 Saved Recordings ({recordings.length})
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {recordings.map(recording => (
                <div key={recording.id} className="border-2 border-gray-200 rounded-lg p-4">
                  <video
                    src={recording.url}
                    controls
                    className="w-full h-40 bg-black rounded mb-2"
                  />
                  <p className="text-xs text-gray-500 mb-1">{recording.timestamp}</p>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Watching: {recording.videoTitle}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => downloadRecording(recording)}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded flex items-center justify-center gap-1 text-sm"
                    >
                      <Download size={16} />
                      Download
                    </button>
                    <button
                      onClick={() => deleteRecording(recording.id)}
                      className="bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded flex items-center justify-center"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}