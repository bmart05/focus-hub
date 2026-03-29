/* eslint-disable react-hooks/set-state-in-effect */
import CircularTimer from "./components/CircularTimer";
import rainAudio from "./assets/audio/rain.mp3";
import rainVideo from "./assets/backgrounds/rain.mp4"
import forestAudio from "./assets/audio/forest.mp3"
import forestVideo from "./assets/backgrounds/forest.mp4"
import { useEffect,useState,useRef } from "react";

const TimerStates = {
    focus: "Focus",
    shortBreak: "Short Break",
    longBreak: "Long Break"
}

const ThemeStates = {
    rain: {
      name: "Rain",
      audio: rainAudio,
      backdrop: rainVideo
    },
    forest: {
      name: "Forest",
      audio: forestAudio,
      backdrop: forestVideo
    }
}

function App() {
    const focusTime = 1500; //25 minutes
    const shortBreakTime = 300; //5 minutes
    const longBreakTime = 900; //15 minutes;

    const [seconds, setSeconds] = useState(focusTime);
    const [isActive, setIsActive] = useState(false);
    const [timerState, setTimerState] = useState(TimerStates.focus);

    const [theme, setTheme] = useState(ThemeStates.rain);

    let audioRef = useRef(new Audio(theme.audio));

    const toggleTimer = () => {
        setIsActive(!isActive)
    }

    const getTotalTime = () => {
        switch(timerState) {
            case TimerStates.shortBreak: return shortBreakTime;
            case TimerStates.longBreak: return longBreakTime;
            default: return focusTime;
        }
    }

    const fadeInAudio = () => {
        audioRef.current.volume = 0;
        audioRef.current.play();
        const interval = setInterval(() => {
            if(audioRef.current.volume < 0.95) {
                audioRef.current.volume += 0.05
            }
            else {
                audioRef.current.volume = 1;
                clearInterval(interval);
            }
        },50)
    } 
    const fadeOutAudio = () => {
        const interval = setInterval(() => {
            if(audioRef.current.volume > 0.05) {
                audioRef.current.volume -= 0.05
            }
            else {
                audioRef.current.volume = 0;
                audioRef.current.pause();
                clearInterval(interval);
            }
        },50)
    } 

    const handleThemeChange = (e) => {
      setTheme(e.target.value)

      if(audioRef.current) {
        audioRef.current.src = theme.audio;
        audioRef.current.load();

        if(isActive) {
          audioRef.current.play();
        }
      }
    }


    useEffect(()=>{
        let intervalId = null;

        if(isActive) {
            intervalId = setInterval(() => {
                setSeconds(prev => {
                    if(prev <= 0) {
                        setIsActive(false);
                        fadeOutAudio();
                        
                        if(timerState == TimerStates.focus) {
                            setTimerState(TimerStates.shortBreak)
                        }
                        else {
                            setTimerState(TimerStates.focus)
                        }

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
          setSeconds(getTotalTime());
      }
    }, [timerState, isActive]);

    return (
      <main className='min-h-screen bg-black/50 backdrop-blur-3xl flex flex-col items-center justify-center'>
        <div className="fixed inset-0 -z-10 overflow-hidden"> {/* Video background */}
            <video
              key={theme}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover" 
            >
              <source src={theme.backdrop} type="video/mp4" />
            </video>

            <div className="absolute inset-0 bg-slate-900/40"></div>
        </div>

        <h1
          className="text-4xl absolute top-0 m-10 font-extrabold text-white/80 drop-shadow-xl"
        >
          Pomodoro Timer
        </h1>
        <div className="bg-white/20 backdrop-blur-sm drop-shadow-xl p-5 rounded-xl flex flex-col items-center justify-center"> {/* Timer component */}
            <h2 className="bg-white/30 p-2 w-full rounded-xl drop-shadow-2xl text-center text-white text-lg font-bold ">
                {timerState}
            </h2>
            <CircularTimer timeLeft={seconds} percent={(seconds/getTotalTime())*100}/>
            <button 
                className="bg-white/30 backdrop-blur-xl rounded-xl drop-shadow-xl p-2 pl-10 pr-10 font-bold text-white" 
                onClick={toggleTimer}
            >
                {(isActive) ? "Pause Focus" : "Start Focus"}
            </button>
        </div>
        <select 
        className="absolute bottom-0 bg-white/30 backdrop-blur-xl drop-shadow-xl rounded-xl p-2 m-10 w-44 text-white text-center "
        name="theme" id="theme" onChange={handleThemeChange}>
          <option value={ThemeStates.rain}>Rain</option>
          <option value={ThemeStates.forest}>Forest</option>
        </select>
      </main>
    );
}

export default App
