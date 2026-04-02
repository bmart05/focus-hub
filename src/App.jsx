/* eslint-disable react-hooks/set-state-in-effect */
import CircularTimer from "./components/CircularTimer";
import { useEffect,useState,useRef } from "react";
import { useNotification } from "./hooks/useNotification";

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

    let audioRef = useRef(new Audio(theme.audio));

    const { _, requestPermission, triggerNotification } = useNotification();

    const toggleTimer = () => {
        requestPermission();
        setIsActive(!isActive)
    }

    const fadeInAudio = () => {
        audioRef.current.volume = 0;
        audioRef.current.loop = true;
        audioRef.current.play();
        const interval = setInterval(() => {
            if(audioRef.current.volume < 0.95) {
                audioRef.current.volume += 0.05
            }
            else {
                audioRef.current.volume = 1;
                clearInterval(interval);
            }
        },100)
    } 
    const fadeOutAudio = () => {
        const interval = setInterval(() => {
            if(audioRef.current.volume > 0.05) {
                audioRef.current.volume -= 0.05
            }
            else {
                audioRef.current.volume = 0;
                audioRef.current.pause();
                audioRef.current.loop = false;
                clearInterval(interval);
            }
        },100)
    } 

    const handleThemeChange = (e) => {
      const selectedName = e.target.value;

      const newTheme = Object.values(ThemeStates).find(s => s.name === selectedName);
      setTheme(newTheme);

      if(audioRef.current) {
        audioRef.current.src = newTheme.audio;
        audioRef.current.load();

        if(isActive) {
          audioRef.current.play();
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
            intervalId = setInterval(() => {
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
            
            if(timerState == TimerStates.focus) {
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

        <h1
          className="text-4xl absolute top-0 m-10 font-extrabold text-white/80 drop-shadow-xl"
        >
          Pomodoro Timer
        </h1>
        <div className="bg-white/20 backdrop-blur-sm drop-shadow-xl p-5 rounded-xl flex flex-col items-center justify-center"> {/* Timer component */}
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
        <select 
        className="absolute bottom-0 bg-white/30 backdrop-blur-xl drop-shadow-xl rounded-xl p-2 m-10 w-44 text-white text-center "
        name="theme" id="theme" onChange={handleThemeChange} value={theme.name}>
          <option value={ThemeStates.rain.name}>{ThemeStates.rain.name}</option>
          <option value={ThemeStates.forest.name}>{ThemeStates.forest.name}</option>
          <option value={ThemeStates.ocean.name}>{ThemeStates.ocean.name}</option>
        </select>
      </main>
    );
}

export default App
