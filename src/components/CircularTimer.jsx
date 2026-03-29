

const CircularTimer = ({percent, timeLeft}) => {
    const radius = 45;
    const circumference = 2*radius*Math.PI;
    const strokeSize = 5;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft - minutes*60


    const strokeDashOffset = circumference - (percent/100) * circumference;

    return (
        <div className='relative flex items-center justify-center w-64 h-64 m-10'>
            <svg viewBox="0 0 100 100" className='absolute w-full h-full -rotate-90'>
                <circle
                    cx="50%"
                    cy="50%"
                    r={`${radius}%`}
                    className={`fill-none stroke-white/10 stroke-[${strokeSize}]`}
                />
                
                <circle 
                    cx="50%"
                    cy="50%"
                    r={`${radius}%`}
                    className={`fill-none stroke-white stroke-[${strokeSize}]`}
                    style={{
                        strokeDasharray: `${circumference}`,
                        strokeDashoffset: strokeDashOffset,
                        strokeLinecap: 'round'
                    }}
                />
            </svg>
            <h1 className="text-[60px] font-bold text-white">{minutes}:{String(seconds).padStart(2,'0')}</h1>
        </div>
    );
}

export default CircularTimer
