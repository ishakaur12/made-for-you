import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Star, Mail, Check, X, ArrowRight, Upload, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

type Stage = 'welcome' | 'mood' | 'quiz' | 'memory' | 'message' | 'certificate';

type QuizQuestion = {
  id: number;
  question: string;
  type: 'text' | 'choice';
  options?: string[];
};

type Memory = {
  id: string;
  author: string;
  text: string;
  isMine: boolean;
};

const FORMSPREE_URL = 'https://formspree.io/f/xwlbwjvo';

const AFFIRMATIONS: Record<string, string> = {
  brave: 'You are braver than you believe, stronger than you seem, and loved more than you know. 💗',
  kind: 'Your kindness is a quiet superpower that makes the world softer for everyone around you. 🌸',
  loved: 'You are so deeply loved — not for what you do, but simply for who you are. 💌',
  enough: 'You are enough. Exactly as you are, right now, in this very moment. ✨',
  strong: 'You have survived every hard day so far. That is strength no one can take from you. 💪',
  beautiful: 'Your heart is the most beautiful thing about you — and it shines. 🌷',
};

const QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: 1, question: 'What is your favorite memory of us together?', type: 'text' },
  { id: 2, question: 'If our friendship were a song, what would it be?', type: 'text' },
  {
    id: 3,
    question: 'What do you think makes our friendship special?',
    type: 'choice',
    options: ['We always laugh together', 'We understand each other', 'We show up for each other', 'All of the above 💗'],
  },
  { id: 4, question: 'What is one thing you want us to do together someday?', type: 'text' },
  {
    id: 5,
    question: 'How would you describe me in one word?',
    type: 'choice',
    options: ['Kind', 'Funny', 'Loyal', 'Chaotic (in a good way)'],
  },
];

const FLOATING_EMOJIS = ['💗', '✨', '🌸', '💌', '🕊️', '💖', '🌷', '⭐'];

export default function App() {
  const [stage, setStage] = useState<Stage>('welcome');
  const [name, setName] = useState('');
  const [typedText, setTypedText] = useState('');
  const [mood, setMood] = useState('');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [memories, setMemories] = useState<Memory[]>([]);
  const [memoryInput, setMemoryInput] = useState('');
  const [viewMineOnly, setViewMineOnly] = useState(false);
  const [message, setMessage] = useState('');
  const [affirmationWord, setAffirmationWord] = useState('');
  const [revealedAffirmation, setRevealedAffirmation] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sticker, setSticker] = useState('💗');

  const fullWelcome = 'Made for You, by Isha 💌';
  const cursorRef = useRef<HTMLDivElement>(null);

  // Typing animation
  useEffect(() => {
    if (stage !== 'welcome') return;
    let i = 0;
    const interval = setInterval(() => {
      setTypedText(fullWelcome.slice(0, i + 1));
      i++;
      if (i >= fullWelcome.length) clearInterval(interval);
    }, 90);
    return () => clearInterval(interval);
  }, [stage]);

  // Sparkly cursor trail
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!cursorRef.current) return;
      const sparkle = document.createElement('div');
      sparkle.textContent = '✨';
      sparkle.style.position = 'fixed';
      sparkle.style.left = e.clientX + 'px';
      sparkle.style.top = e.clientY + 'px';
      sparkle.style.pointerEvents = 'none';
      sparkle.style.fontSize = '14px';
      sparkle.style.zIndex = '9999';
      sparkle.style.transition = 'all 0.8s ease-out';
      sparkle.style.opacity = '1';
      document.body.appendChild(sparkle);
      requestAnimationFrame(() => {
        sparkle.style.transform = 'translate(-50%, -50%) scale(0.3)';
        sparkle.style.opacity = '0';
      });
      setTimeout(() => sparkle.remove(), 800);
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const handleStart = () => {
    if (name.trim()) setStage('mood');
  };

  const handleMoodSubmit = () => {
    if (mood.trim()) setStage('quiz');
  };

  const handleQuizAnswer = (answer: string) => {
    setQuizAnswers({ ...quizAnswers, [QUIZ_QUESTIONS[quizIndex].id]: answer });
  };

  const handleQuizNext = () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex(quizIndex + 1);
    } else {
      setStage('memory');
    }
  };

  const handleAddMemory = () => {
    if (!memoryInput.trim()) return;
    const newMemory: Memory = {
      id: Date.now().toString(),
      author: name || 'Anonymous',
      text: memoryInput.trim(),
      isMine: true,
    };
    setMemories([newMemory, ...memories]);
    setMemoryInput('');
  };

  const handleAffirmation = () => {
    const key = affirmationWord.trim().toLowerCase();
    if (AFFIRMATIONS[key]) {
      setRevealedAffirmation(AFFIRMATIONS[key]);
    } else {
      setRevealedAffirmation(
        `Whatever word you chose, know this: you are wonderful, and I'm so glad you're in my life. 💗`
      );
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name,
          mood,
          quizAnswers,
          message,
          affirmation: revealedAffirmation,
        }),
      });
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredMemories = viewMineOnly ? memories.filter((m) => m.isMine) : memories;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 relative overflow-hidden">
      {/* Floating background emojis */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {FLOATING_EMOJIS.map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-3xl opacity-30"
            initial={{ y: '110vh', x: `${(i * 13) % 100}vw` }}
            animate={{ y: '-10vh' }}
            transition={{
              duration: 12 + i * 2,
              repeat: Infinity,
              delay: i * 1.5,
              ease: 'linear',
            }}
          >
            {emoji}
          </motion.div>
        ))}
      </div>

      <div ref={cursorRef} />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-3xl">
        <AnimatePresence mode="wait">
          {/* ============ WELCOME ============ */}
          {stage === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-screen text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-6xl mb-6"
              >
                💌
              </motion.div>
              <h1 className="text-4xl md:text-5xl font-serif text-pink-600 mb-4 min-h-[60px]">
                {typedText}
                <span className="animate-pulse">|</span>
              </h1>
              <p className="text-gray-600 mb-8 max-w-md">
                A little something I made, just for you. Take your time. 💗
              </p>
              <Card className="w-full max-w-sm bg-white/80 backdrop-blur">
                <CardContent className="pt-6 space-y-4">
                  <Label htmlFor="name">What should I call you?</Label>
                  <Input
                    id="name"
                    placeholder="Your name, love..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                  />
                  <Button onClick={handleStart} className="w-full" disabled={!name.trim()}>
                    Enter Your Name to Begin <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ============ MOOD ============ */}
          {stage === 'mood' && (
            <motion.div
              key="mood"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-screen"
            >
              <Card className="w-full max-w-xl bg-white/90 backdrop-blur">
                <CardHeader>
                  <CardTitle className="font-serif text-pink-600 flex items-center gap-2">
                    <Heart className="h-5 w-5 fill-pink-400 text-pink-400" />
                    Hi {name}...
                  </CardTitle>
                  <CardDescription className="text-base pt-2">
                    Before we dive in... how are you feeling today, love? What made you smile, or what made your heart a little heavy?
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder="Let it all out here... I'm listening. 💗"
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    rows={6}
                  />
                  <Button onClick={handleMoodSubmit} className="w-full" disabled={!mood.trim()}>
                    Heart Unloaded 💗
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ============ QUIZ ============ */}
          {stage === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-screen"
            >
              <Card className="w-full max-w-xl bg-white/90 backdrop-blur">
                <CardHeader>
                  <CardDescription>
                    Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                  </CardDescription>
                  <CardTitle className="font-serif text-pink-600 text-xl pt-2">
                    {QUIZ_QUESTIONS[quizIndex].question}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {QUIZ_QUESTIONS[quizIndex].type === 'text' ? (
                    <Textarea
                      placeholder="Type your answer here..."
                      value={quizAnswers[QUIZ_QUESTIONS[quizIndex].id] || ''}
                      onChange={(e) => handleQuizAnswer(e.target.value)}
                      rows={4}
                    />
                  ) : (
                    <div className="space-y-2">
                      {QUIZ_QUESTIONS[quizIndex].options?.map((opt) => (
                        <Button
                          key={opt}
                          variant={
                            quizAnswers[QUIZ_QUESTIONS[quizIndex].id] === opt
                              ? 'default'
                              : 'outline'
                          }
                          className="w-full justify-start text-left h-auto py-3"
                          onClick={() => handleQuizAnswer(opt)}
                        >
                          {opt}
                        </Button>
                      ))}
                    </div>
                  )}
                  <Button
                    onClick={handleQuizNext}
                    className="w-full"
                    disabled={!quizAnswers[QUIZ_QUESTIONS[quizIndex].id]}
                  >
                    {quizIndex < QUIZ_QUESTIONS.length - 1 ? 'Next' : 'Continue'} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ============ MEMORY WALL ============ */}
          {stage === 'memory' && (
            <motion.div
              key="memory"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-8"
            >
              <Card className="bg-white/90 backdrop-blur mb-6">
                <CardHeader>
                  <CardTitle className="font-serif text-pink-600 flex items-center gap-2">
                    <Star className="h-5 w-5 fill-pink-400 text-pink-400" />
                    The Memory Wall
                  </CardTitle>
                  <CardDescription>
                    Drop a memory, a moment, a feeling. Anything you want to remember. 💗
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder="I remember when..."
                    value={memoryInput}
                    onChange={(e) => setMemoryInput(e.target.value)}
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button onClick={handleAddMemory} disabled={!memoryInput.trim()}>
                      Add Memory
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setViewMineOnly(!viewMineOnly)}
                    >
                      {viewMineOnly ? 'View Everyone' : 'View Only Mine'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2 mb-6">
                {filteredMemories.length === 0 && (
                  <p className="text-gray-500 text-center col-span-2 py-8">
                    No memories yet — be the first to add one. 💗
                  </p>
                )}
                {filteredMemories.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <Card className="bg-gradient-to-br from-pink-50 to-purple-50 h-full">
                      <CardContent className="pt-6">
                        <p className="text-gray-700 mb-3">{m.text}</p>
                        <p className="text-xs text-pink-500">— {m.author}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              <Button onClick={() => setStage('message')} className="w-full">
                Continue <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          )}

          {/* ============ MESSAGE & AFFIRMATION ============ */}
          {stage === 'message' && (
            <motion.div
              key="message"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-8 space-y-6"
            >
              <Card className="bg-white/90 backdrop-blur">
                <CardHeader>
                  <CardTitle className="font-serif text-pink-600 flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Leave Me a Message
                  </CardTitle>
                  <CardDescription>
                    Anything you want to tell me. It goes straight to my heart. 💌
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder="Dear Isha..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                  />
                  {!sent ? (
                    <Button
                      onClick={handleSendMessage}
                      disabled={!message.trim() || sending}
                      className="w-full"
                    >
                      {sending ? 'Sending...' : 'Send to Isha 💗'}
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 text-green-600">
                      <Check className="h-5 w-5" /> Sent! Thank you, love. 💗
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-white/90 backdrop-blur">
                <CardHeader>
                  <CardTitle className="font-serif text-pink-600">
                    A Little Affirmation For You ✨
                  </CardTitle>
                  <CardDescription>
                    Type a word that describes how you want to feel — like "brave", "kind", "loved", "enough", "strong", or "beautiful".
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Type a word..."
                    value={affirmationWord}
                    onChange={(e) => setAffirmationWord(e.target.value)}
                  />
                  <Button onClick={handleAffirmation} disabled={!affirmationWord.trim()}>
                    Reveal My Affirmation
                  </Button>
                  {revealedAffirmation && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-xl bg-gradient-to-br from-pink-100 to-purple-100 text-pink-800 italic"
                    >
                      {revealedAffirmation}
                    </motion.div>
                  )}
                </CardContent>
              </Card>

              <Button onClick={() => setStage('certificate')} className="w-full">
                One Last Thing... <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          )}

          {/* ============ CERTIFICATE ============ */}
          {stage === 'certificate' && (
            <motion.div
              key="certificate"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-8 space-y-6"
            >
              <div className="print-area">
                <Card className="bg-gradient-to-br from-pink-50 via-white to-purple-50 border-4 border-pink-300">
                  <CardContent className="p-8 md:p-12 text-center space-y-6">
                    <div className="text-5xl">{sticker}</div>
                    <h2 className="font-serif text-3xl md:text-4xl text-pink-600">
                      Certificate of Friendship
                    </h2>
                    <p className="text-gray-600">This certifies that</p>
                    <p className="font-serif text-3xl text-purple-600 border-b-2 border-pink-300 inline-block px-8 pb-2">
                      {name || 'You'}
                    </p>
                    <p className="text-gray-600 max-w-md mx-auto">
                      is hereby recognized as an official, irreplaceable, forever friend of Isha —
                      with all the love, laughter, and late-night talks that come with it. 💗
                    </p>
                    {revealedAffirmation && (
                      <p className="italic text-pink-700 max-w-md mx-auto">
                        "{revealedAffirmation}"
                      </p>
                    )}
                    <div className="flex justify-between items-end pt-8 text-sm text-gray-500">
                      <div className="text-left">
                        <p className="border-t border-gray-400 pt-1 px-4">Isha</p>
                        <p>Your friend, always</p>
                      </div>
                      <div className="text-right">
                        <p className="border-t border-gray-400 pt-1 px-4">{new Date().toLocaleDateString()}</p>
                        <p>Date</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="mb-2 block">Pick your sticker 💗</Label>
                  <div className="flex gap-2 flex-wrap">
                    {['💗', '🌸', '✨', '💌', '🕊️', '⭐'].map((s) => (
                      <Button
                        key={s}
                        variant={sticker === s ? 'default' : 'outline'}
                        onClick={() => setSticker(s)}
                        className="text-xl"
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
                <Button onClick={handlePrint} className="w-full">
                  <Download className="mr-2 h-4 w-4" /> Print / Save Certificate
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setStage('welcome');
                    setName('');
                    setTypedText('');
                    setMood('');
                    setQuizIndex(0);
                    setQuizAnswers({});
                    setMemories([]);
                    setMessage('');
                    setAffirmationWord('');
                    setRevealedAffirmation('');
                    setSent(false);
                  }}
                  className="w-full"
                >
                  Start Over
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
