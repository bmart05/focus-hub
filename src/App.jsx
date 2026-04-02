/* eslint-disable react-hooks/set-state-in-effect */
import CircularTimer from "./components/CircularTimer";
import { useEffect,useState,useRef } from "react";
import { useNotification } from "./hooks/useNotification";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faVolume, faVolumeXmark } from "@fortawesome/free-solid-svg-icons";

const TimerStates = {
    focus: {
      name: "Focus",
      time: 1500
    },
    shortBreak: {
      name: "Short Break",
      time: 300
    },
    longBreak: {
      name: "Long Break",
      time: 900
    }
}

const ThemeStates = {
    rain: {
      name: "Rain",
      audio: "/audio/rain.mp3",
      backdrop: "/backgrounds/rain.mp4"
    },
    forest: {
      name: "Forest",
      audio: "/audio/forest.mp3",
      backdrop: "/backgrounds/forest.mp4"
    },
    ocean: {
      name: "Ocean",
      audio: "/audio/ocean.mp3",
      backdrop: "/backgrounds/ocean.mp4"
    }
}

function App() {
    const [timerState, setTimerState] = useState(TimerStates.focus);
    const [isActive, setIsActive] = useState(false);
    const [seconds, setSeconds] = useState(timerState.time);

    const [theme, setTheme] = useState(ThemeStates.rain);

    let audioCurrent = useRef(new Audio(theme.audio));
    let audioNext = useRef(new Audio()); // used to fade between audio tracks when changing theme
    const [fadeInterval, setFadeInterval] = useState(null);
    const [transitionInterval, setTransitionInterval] = useState(null);
    const [isMuted, setIsMuted] = useState(false);

    const { _, requestPermission, triggerNotification } = useNotification();

    const toggleTimer = () => {
        requestPermission();
        setIsActive(!isActive)
    }

    const fadeInAudio = () => {
        if(fadeInterval) {
          clearInterval(fadeInterval);
        }

        audioCurrent.current.loop = true;
        audioCurrent.current.play();
        const interval = setInterval(() => {
            if(audioCurrent.current.volume < 0.95) {
                audioCurrent.current.volume += 0.05
            }
            else {
                audioCurrent.current.volume = 1;
                clearInterval(interval);
                setFadeInterval(null);
            }
        },100);
        setFadeInterval(interval);
    } 
    const fadeOutAudio = () => {
        if(fadeInterval) {
          clearInterval(fadeInterval);
        }


        const interval = setInterval(() => {
            if(audioCurrent.current.volume > 0.05) {
                audioCurrent.current.volume -= 0.05
            }
            else {
                audioCurrent.current.volume = 0;
                audioCurrent.current.pause();
                audioCurrent.current.loop = false;
                clearInterval(interval);
                setFadeInterval(null);
            }
        },100);
        setFadeInterval(interval);
    } 
    const toggleMute = () => {
      if(isMuted && isActive) { //only fade in if muted and timer is active
        fadeInAudio();
      }
      else if (isActive) { //only fade out if music is already playing
        fadeOutAudio();
      }
  
      
      setIsMuted(!isMuted); //if isMuted is true, the timer will not attempt to play music
    }
    const changeAudioTrack = (newTrack) => {
      if(transitionInterval) {
        clearInterval(transitionInterval); //don't allow multiple transitions at the same time
      }
      if(fadeInterval) { //track is currently being faded in
        clearInterval(fadeInterval) //stop fade as this will interfere with transition
      }

      audioNext.current.src = newTrack;
      audioNext.current.load();
      audioNext.current.volume = 0; //should always start at 0
      audioNext.current.loop = true;

      audioNext.current.play();
      
      const interval = setInterval(()=>{
        
        if(audioCurrent.current.volume > 0.05) {
          audioCurrent.current.volume -= 0.05;
          audioNext.current.volume += 0.05;
        }
        else {
          audioCurrent.current.pause();
          audioCurrent.current.volume = 0;

          audioNext.current.volume = 1;

          const temp = audioCurrent.current;
          audioCurrent.current = audioNext.current;
          audioNext.current = temp;
          audioNext.current.pause();

          clearInterval(interval);
        }
      },100)
      setTransitionInterval(interval)
    } 

    const handleThemeChange = (e) => {
      const selectedName = e.target.value;

      const newTheme = Object.values(ThemeStates).find(s => s.name === selectedName);
      setTheme(newTheme);

      if(audioCurrent.current) {
        if(isActive && !isMuted) {
          changeAudioTrack(newTheme.audio);
        }
        else {
          audioCurrent.current.src = newTheme.audio;
        }
      }
    }

    const handleTimerStateChange = (e) => {
      const selectedName = e.target.value;

      setIsActive(false); //the timer must be reset
      setTimerState(Object.values(TimerStates).find(s => s.name == selectedName))
    }


    useEffect(()=>{ // timer function
        let intervalId = null;

        if(isActive) {
            intervalId = setFadeInterval(() => {
                setSeconds(prev => {
                    if(prev <= 0) {
                        setIsActive(false);
                        fadeOutAudio();
                        
                        if(timerState == TimerStates.focus) {
                            setTimerState(TimerStates.shortBreak);
                            triggerNotification("Focus complete", {
                              body: "Focus completed, time to take a break!"
                            });
                        }
                        else {
                            setTimerState(TimerStates.focus)
                            triggerNotification("Break complete", {
                              body: "Break completed, time to focus!"
                            });
                        }

                        clearInterval(intervalId)
                        return 0; // this stops the timer from going below 0
                    }
                    return prev - 1;
                })
            }, 1000);
            
            if(timerState == TimerStates.focus && !isMuted) {
                fadeInAudio();
            }
        } else {
            fadeOutAudio();
        }
        return () => clearInterval(intervalId);
    },[isActive]);

    useEffect(()=>{
      if(!isActive) {
          setSeconds(timerState.time);
          fadeOutAudio();
      }
    }, [timerState, isActive]);


    return (
      <main className='min-h-screen flex flex-col items-center justify-center'>
        <div className="fixed inset-0 -z-10 overflow-hidden"> {/* Video background */}
            <video
                key={theme.name}
                autoPlay
                loop
                muted
                playsInline
                preload="none"
                className="w-full h-full object-cover" 
            >
                <source src={theme.backdrop} type="video/mp4" />
            </video>

            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"></div>
        </div>

        <div className="absolute top-0 z-50 w-screen p-2 flex items-center justify-center"> {/* Navbar */}
          <h1 className="text-2xl font-bold text-white/70 ">Pomodoro Timer</h1>
        </div>

        <div className="bg-white/20 backdrop-blur-lg drop-shadow-xl p-5 rounded-xl flex flex-col items-center justify-center"> {/* Timer component */}
            <select 
              className="bg-white/30 p-2 w-full rounded-xl drop-shadow-2xl text-center text-white text-lg font-bold "
              name="timerState" 
              id="timerState"
              value={timerState.name}
              onChange={handleTimerStateChange}
            >
              <option value={TimerStates.focus.name}>{TimerStates.focus.name}</option>
              <option value={TimerStates.shortBreak.name}>{TimerStates.shortBreak.name}</option>
              <option value={TimerStates.longBreak.name}>{TimerStates.longBreak.name}</option>
            </select>
            <CircularTimer timeLeft={seconds} percent={(seconds/timerState.time)*100}/>
            <button 
                className="bg-white/30 backdrop-blur-xl rounded-xl drop-shadow-xl p-2 pl-10 pr-10 font-bold text-white" 
                onClick={toggleTimer}
            >
                {(isActive) ? "Pause Focus" : "Start Focus"}
            </button>
        </div>

        <div className="absolute bottom-0 w-full flex items-center justify-center">
          <select /* Theme picker */
          className="bg-white/30 backdrop-blur-xl drop-shadow-xl rounded-xl p-2 m-10 w-44 text-white text-center "
          name="theme" id="theme" onChange={handleThemeChange} value={theme.name}>
            <option value={ThemeStates.rain.name}>{ThemeStates.rain.name}</option>
            <option value={ThemeStates.forest.name}>{ThemeStates.forest.name}</option>
            <option value={ThemeStates.ocean.name}>{ThemeStates.ocean.name}</option>
          </select>
          <button onClick={toggleMute}>
            {isMuted ? <FontAwesomeIcon icon={faVolumeXmark} className="text-white text-xl"/> : <FontAwesomeIcon icon={faVolume} className="text-white text-xl"/>}
          </button>
        </div>
      </main>
    );
}

export default App
