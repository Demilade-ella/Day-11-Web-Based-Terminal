import React, { useState, useEffect, useRef } from 'react';
import { Sun, Cloud, CloudRain, CloudLightning, Snowflake, ChartLine, TrendingUp, TrendingDown, Timer, Bell, X, Search, ExternalLink } from 'lucide-react';
import '../styles/Terminal.css';

const Typewriter = ({ text, speed = 25 }) => {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
        setDisplayedText("");

        let currentString = "";
        let i = 0;

        const timer = setInterval(() => {
            if (i < text.length) {
                currentString += text.charAt(i);
                setDisplayedText(currentString);
                i++;
            } else {
                clearInterval(timer);
            }
        }, speed);

        return () => {
            clearInterval(timer);
        };
    }, [text, speed]);

    return <span> {displayedText} </span>
};

const DEV_JOKES =[
    "Why do programmers perfer dark mode? Because light attracts bugs.",
    "Real programmers count from 0",
    "Hardware: The part of a computer that you can kick",
    "A user interface is like a joke. If you have to explain it, it's not thatt good.",
    "A programmer's wife tells him: 'Run to the store and pick up a loaf of bread. If they have eggs, get a dozen.' He comes home with 12 loaves of bread.",
    "Debugging is like being the detective in a crime movie where you are also the murderer.",
    "Java programmers wear glasses because they can't C#.",
    "Why was the JavaScript developer sad? Because they didn't know how to 'null' their feelings.",
    "There are two ways to write error-free programs; only the third one works.",
    "If at first you don't succeed; call it version 1.0.",
    "Why did the functions stop calling each other? Because they had too many arguments."
];

const TECH_QUOTES = [
  "“The best way to predict the future is to invent it.” - Alan Kay",
  "“Code is like humor. When you have to explain it, it's bad.” - Cory House",
  "“Simplicity is the soul of efficiency.” - Austin Freeman",
  "“Fix the cause, not the symptom.” - Steve Maguire",
  "“First, solve the problem. Then, write the code.” - John Johnson",
  "“Programs must be written for people to read, and only incidentally for machines to execute.” - Harold Abelson",
  "“Talk is cheap. Show me the code.” - Linus Torvalds",
  "“Software is a great combination between artistry and engineering.” - Bill Gates"
];

const getWeatherDetails = (code) => {
    if (code === 0) return {
        label: "Clear Skies",
        icon: <Sun size={16} className='weather-icon' />
    };
    if (code <= 3) return {
        label: "Partly Cloudy",
        icon: <Cloud size={16} className='weather-icon' />
    };
    if (code <= 67) return {
        label: "Rainy",
        icon: <CloudRain size={16} className='weather-icon' />
    };
    if (code <= 77) return {
        label: "Snowy",
        icon: <Snowflake size={16} className='weather-icon' />
    };
    return {
        label: "Stormy",
        icon: <CloudLightning size={16} className='weather-icon' />
    };
};

function Terminal() {
    const [input, setInput] = useState("");
    const [history, setHistory] = useState([
        {
            type: 'output',
            content: 'Welcome to Demi Terminal v1.0.0'
        },
        {
            type: 'output',
            content: 'Type "help" to see available commands.'
        }
    ]);

    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('term_theme') || "martix";
    });

    useEffect(() => {
        localStorage.setItem('term_theme', theme);
    }, [theme]);

    const [notification, setNotification] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);

    const [historyIndex, setHistoryIndex] = useState(-1);

    const inputRef = useRef(null);
    const bottomRef = useRef(null);

    const focusInput = () => inputRef.current.focus();

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    const [todos, setTodos] = useState(() => {
        const saved = localStorage.getItem('term_todos');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('term_todos', JSON.stringify(todos));
    }, [todos]);         

    const handleCommand = async (e) => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            const commandHistory = history.filter(h => h.type === 'command');
            if (commandHistory.length > 0) {
                const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
                setHistoryIndex(newIndex);
                setInput(commandHistory[commandHistory.length - 1 - newIndex].content);
            }
        } else if (e.key === 'Enter') {
            const fullCommand = input.trim();
            if(!fullCommand) return;

            setHistoryIndex(-1);

            const [cmd, ...args] = fullCommand.split(' ');
            const argument = args.join(' ').trim();

            const newHistory = [...history, {
                type: 'command',
                content: fullCommand
            }];
            setHistory(newHistory);

            setInput("");

            let response = "";

            switch (cmd.toLowerCase()) {
                case 'help':
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: "Available: fetch, crypto [symbol], joke, todo, whoami, weather, theme, quote, timer [min], google, clear",
                        isSuccess: true
                    }]);
                    return;
                case 'clear':
                    setHistory([]);
                    setInput("");
                    return;
                case 'fetch':
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: `\nOS: ChromeOS / Linux\nHOST: Chromebook\nSHELL: React-Term-v1\nKERNEL: 2026-v11\nDAY: 11/100\nSTATUS: Active`,
                        isSuccess: true
                    }]);
                    return;
                case 'crypto':
                    if (!argument) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: crypto [symbol] (e.g., crypto btc)",
                            isSuccess: true
                        }]);
                        return;
                    }
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: "Connecting to exchange..."
                    }]);
                    try {
                        const symbol = argument.trim().toLowerCase();

                        const coinMap = { 
                            'btc': 'bitcoin',
                            'eth': 'ethereum',
                            'sol': 'solana',
                            'doge': 'dogecoin',
                            'ada': 'cardano'
                        };
                        const coinId = coinMap[symbol] || symbol;

                        const res = await fetch(
                            `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`
                        );

                        if (!res.ok) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "API Limit reached or invalid coin",
                                isError: true
                            }]);
                            return;
                        };

                        const data = await res.json()
                            
                        if (data && data[coinId]) {
                            const price = data[coinId].usd.toLocaleString();
                            const change = data[coinId].usd_24h_change.toFixed(2);
                            const isUp = data[coinId].usd_24h_change >= 0;

                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: (
                                    <div className='flex-row items-center gap-2'>
                                        <ChartLine size={18} className='crypto-icon' />
                                        <span style={{ fontWeight: 'bold' }}> {coinId.toUpperCase()}: </span>
                                        <span className='output-success'> ${price} </span>
                                        {isUp ? <TrendingUp size={16} color='#00ff41' /> : <TrendingDown size={16} color='#ff4141' />}
                                        <span style={{ color: isUp ? "#00ff41" : "#ff4141" }}>
                                            {isUp ? '+' : ''}{change}%
                                        </span>
                                    </div>
                                )
                            }]);
                        } else {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `Error: Coin "${symbol}" not found on CoinGecko.`,
                                isError: true
                            }]);
                            return;
                        }
                    } catch (err) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "API Error: Network issue or rate limit.",
                                isError: true
                            }]);
                        }
                        return;
                case 'joke':
                    setHistory([...newHistory, {
                        type: 'output',
                        content: 'Searching the archives for humor...'
                    }]);
                    await new Promise(resolve => setTimeout(resolve, 600));
                    const joke = DEV_JOKES[Math.floor(Math.random() * DEV_JOKES.length)];
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: joke,
                        isJoke: true
                    }]);
                    return;
                case 'todo':
                    const [action, ...taskParts] = argument.split(" ");
                    const taskText = taskParts.join(" ");

                    if (action === 'add' && taskText) {
                        setTodos([...todos, taskText]);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `[OK] Added: "${taskText}"`,
                            isSuccess: true
                        }]);
                        return;
                    } else if (action === 'ls' || !action) {
                        if (todos.length === 0) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "Your todo list is empty. Use 'todo add [task]'"
                            }]);
                        } else {
                            const listContent = "CURRENT TASKS:\n" + todos.map((t, i) => `${i + 1}. ${t}`).join("\n");
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: listContent,
                                isList: true
                            }]);
                            return;
                        }
                    }
                    else if (action === 'rm') {
                        const index = parseInt(taskText) - 1;
                        if (!isNaN(index) && todos[index]) {
                            const removed = todos[index];
                            const newTodos = todos.filter((_, i) => i !== index);
                            setTodos(newTodos);
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `[DELETED] "${removed}"`,
                                isSuccess: true
                            }]);
                            return;
                        } else {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "Usage: todo rm [number]"
                            }]);
                        }
                    }
                    else {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage:\n todo add [task]\n todo ls\n todo rm [number]"
                        }]);
                    }
                    return;
                case 'whoami':
                    setHistory([...newHistory, {
                        type: 'output',
                        content: 'Accessing profile...'
                    }]);
                    setTimeout(() => {
                        const profile = `
> ROLE: Front-end Develper| Learning Back-end Development
> TECH: React, Node.js, Linux, ChromeOS
> STATUS: Day 11 of 100DaysOfCode
> MISSION: Building 100 projects in 100 days.

[GitHub] github.com/Demilade-ella
[X] x.com/OluwaDemiDev
                        `;
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: profile,
                            isSuccess: true
                        }]);
                    }, 500)
                    return;
                case 'weather':
                    if (!argument) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: weather [city] (e.g., weather London)"
                        }]);
                        return;
                    } 
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: "Synchronizing with local weather station..."
                    }]);
                    try {
                        const geoRes = await fetch(
                            `https://geocoding-api.open-meteo.com/v1/search?name=${argument}&count=1`
                        );
                        const geoData = await geoRes.json();

                        if (!geoData.results || geoData.results.length === 0) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `Error: Could not find city "${argument}"`,
                                isError: true
                            }]);
                        } else {
                            const { latitude, longitude, name, country } = geoData.results[0];

                            const weatherRes = await fetch(
                                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
                            );
                            const weatherData = await weatherRes.json();
                            const { temperature, windspeed, weathercode } = weatherData.current_weather;

                            const details = getWeatherDetails(weathercode);

                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: (
                                    <div className='weather-display'>
                                        <div> LOCATION: {name}, {country} </div>
                                        <div className='temp-number'> TEMP: {temperature} <span className='temp-unit'> &deg;C </span> </div>
                                        <div> WIND: {windspeed} </div>
                                        <div className='status-line'>
                                            STATUS: {details.label} {details.icon}
                                        </div>
                                    </div>
                                )
                            }]);
                        }
                    } catch (err) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "Error: Unable to reach weather service.",
                                isError: true
                            }]);
                        }
                    return;
                case 'theme':
                    const selectedTheme = argument.toLowerCase();
                    const validThemes = ['matrix', 'cyber', 'dracula'];

                    if (validThemes.includes(selectedTheme)) {
                        setTheme(selectedTheme);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `[SYSTEM] Theme updated to: ${selectedTheme.toUpperCase()}`
                        }]);
                    } else {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `Usage: theme [matrix | cyber | dracula]\nCurrent theme: ${theme}`,
                            isSuccess: true
                        }]);
                    }
                    return;
                case 'quote':
                    setHistory([...newHistory, {
                        type: 'output',
                        content: "Connecting to the archives..."
                    }]);
                    await new Promise(res => setTimeout(res, 800));
                    const randomQuote = TECH_QUOTES[Math.floor(Math.random() * TECH_QUOTES.length)];
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: randomQuote,
                        isQuote: true
                    }])
                    return;
                case 'timer':
                    const minutes = parseFloat(argument);

                    if (isNaN(minutes) || minutes <= 0) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: timer [minutes] (e.g., timer 25)"
                        }]);
                    } else {
                        const totalSeconds = minutes * 60;
                        setTimeLeft(totalSeconds);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: (
                                <div className='flex-row'>
                                    <Timer size={16} className='timer-icon' />
                                    <span> Timer started for {minutes}m. </span>
                                </div>
                            ),
                            isSuccess: true
                        }]);

                        const interval = setInterval(() => {
                            setTimeLeft((prev) => {
                                if (prev <= 1) {
                                    clearInterval(interval);
                                    return null;
                                }
                                return prev - 1;
                            });
                        }, 1000);

                        setTimeout(() => {
                            setNotification({
                                title: "TIME IS UP!",
                                message: `Your ${minutes} minute session has ended.`,
                                time: new Date().toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit'
                                })
                            });

                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `[ALARM] Timer finished at ${new Date().toLocaleTimeString()}`,
                                isSuccess: true
                            }]);
                        }, minutes * 60 * 1000);
                    }
                    return;
                case 'google':
                    if (!argument) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: google [query] (e.g., google how to center a div)"
                        }]);
                    } else {
                        const query = encodeURIComponent(argument);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: (
                                <div className='flex-row items-center gap-2'>
                                    <Search size={16} className='google-icon' />
                                    <span> Searching Google for "{argument}" </span>
                                    <ExternalLink size={14} className='dim-text' />
                                </div>
                            ),
                            isSuccess: true
                        }]);
                        window.open(`https://www.google.com/search?q=${query}`, '_blank');
                    }
                    return;
                default:
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: `Command not found: ${cmd}. Type 'help' for available commands.`,
                        isError: true
                    }]);
                    break;
            }

            if (response) {
                setHistory(prev => [...prev, {
                    type: 'output',
                    content: response
                }]);
            }
        }
    }
    return (
        <div className='terminal-window' data-theme={theme} onClick={focusInput}>
            <div className='terminal-content'>
                {history.map((entry, i) => {
                    const textClasses = [
                        'text',
                        entry.isSuccess ? 'output-success' : '',
                        entry.isJoke ? 'joke-text' : '',
                        entry.isList ? 'output-list' : '',
                        entry.isWeather ? 'weather-output' : '',
                        entry.isQuote ? 'quote-text' : '',
                        entry.isError ? 'output-error' : ''
                    ].join(' ').trim();
                    return (
                        <div key={i} className={`line ${entry.type}`}>
                        {entry.type === 'command' && <span className='prompt'> visitor@demi_terminal:~$ </span>}
                        <span className={textClasses}>
                            {typeof entry.content === 'string' && entry.type === 'output' ? (
                                <Typewriter text={entry.content} />
                            ) : (
                                entry.content
                            )}
                        </span>
                    </div>
                    );
                })};

                <div className='input-live'>
                    <span className='prompt'> visitor@demi_terminal:~$ </span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleCommand}
                        autoFocus
                    />
                </div>
                <div ref={bottomRef} />
            </div>

            {timeLeft !== null && (
                <div className='status-bar'>
                    <Timer size={14} />
                    <span> SYSTEM TIMER: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')} remaining</span>
                </div>
            )}

            <div className='crt-overlay' />

            {notification && (
                <div className='terminal-popup'>
                    <div className='popup-header'>
                        <Bell size={18} />
                        <span> SYSTEM NOTIFICATION </span>
                        <X size={18} className='close-btn' onClick={() => setNotification(null)} />
                    </div>
                    <div className='popup-body'>
                        <h3> {notification.title} </h3>
                        <p> {notification.message} </p>
                        <small> {notification.time} </small>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Terminal;
