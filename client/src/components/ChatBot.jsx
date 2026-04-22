import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BOT_RESPONSES = {
  price:       "Prices vary based on distance, time of day, and surge. Peak hours (8-10 AM, 5-7 PM) may have 1.2x-1.5x surge. I always show you the exact price before booking.",
  cancel:      "You can cancel within 2 minutes for free. After that, a ₹50 cancellation fee applies for Uber/Ola. Rapido charges ₹30. You always decide — I never cancel automatically!",
  uber:        "Uber offers reliable rides with AC cars. They typically have faster ETAs in metro areas. Their surge pricing can be higher during peak hours.",
  ola:         "Ola has competitive pricing and a wide fleet including outstation options. They often have good deals for regular users.",
  rapido:      "Rapido specializes in bike taxis and autos, making them super fast for short distances. Great for budget-conscious riders!",
  backup:      "The Double Booking system books 2 rides simultaneously — a Primary and a Backup. If your primary gets cancelled, you can instantly activate the backup. You're always in control!",
  safe:        "RYDE AI never cancels, switches, or books anything without your explicit confirmation. All actions go through a confirmation popup.",
  compare:     "I compare Uber, Ola, and Rapido in real-time and rank them based on your priority — cheapest or fastest. You see all details before booking.",
  default:     "I'm your RYDE AI assistant! I can help you with:\n• Price questions\n• Ride comparisons\n• Cancellation policies\n• The Double Booking feature\n\nJust ask away! 😊",
};

function getBotResponse(msg) {
  const lower = msg.toLowerCase();
  if (lower.includes('price') || lower.includes('fare') || lower.includes('cost') || lower.includes('cheap')) return BOT_RESPONSES.price;
  if (lower.includes('cancel')) return BOT_RESPONSES.cancel;
  if (lower.includes('uber')) return BOT_RESPONSES.uber;
  if (lower.includes('ola')) return BOT_RESPONSES.ola;
  if (lower.includes('rapido')) return BOT_RESPONSES.rapido;
  if (lower.includes('backup') || lower.includes('double') || lower.includes('two ride')) return BOT_RESPONSES.backup;
  if (lower.includes('safe') || lower.includes('auto') || lower.includes('automatic')) return BOT_RESPONSES.safe;
  if (lower.includes('compare') || lower.includes('difference')) return BOT_RESPONSES.compare;
  return BOT_RESPONSES.default;
}

const QUICK_QUESTIONS = [
  'How is the price calculated?',
  'What is the backup feature?',
  'Cancellation policy?',
  'Uber vs Rapido?',
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, role: 'bot', text: "Hi! I'm RYDE AI Assistant 🤖\n\nI can answer questions about pricing, rides, and policies. What would you like to know?" },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages, open]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;

    const userMsg = { id: Date.now(), role: 'user', text: msg };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    await new Promise(r => setTimeout(r, 700 + Math.random() * 600));
    const response = getBotResponse(msg);
    setMessages(prev => [...prev, { id: Date.now() + 1, role: 'bot', text: response }]);
    setTyping(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* FAB */}
      <motion.button
        className="chat-fab"
        onClick={() => setOpen(o => !o)}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.1 }}
        title="AI Assistant"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={open ? 'close' : 'open'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {open ? '✕' : '🤖'}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="chat-panel"
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="chat-header">
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ fontSize:'1.4rem' }}>🤖</div>
                <div>
                  <div style={{ fontWeight:700, fontSize:'0.9rem' }}>RYDE AI Assistant</div>
                  <div style={{ fontSize:'0.7rem', opacity:0.8 }}>Always here to help</div>
                </div>
              </div>
              <span style={{
                fontSize:'0.65rem', padding:'2px 8px', borderRadius:'var(--radius-full)',
                background:'rgba(16,185,129,0.3)', color:'#fff', fontWeight:600,
              }}>
                ● Online
              </span>
            </div>

            {/* Messages */}
            <div className="chat-messages">
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  className={`chat-bubble ${msg.role}`}
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  style={{ whiteSpace: 'pre-line' }}
                >
                  {msg.text}
                </motion.div>
              ))}

              {typing && (
                <div className="chat-bubble bot" style={{ display:'flex', gap:4, alignItems:'center', padding:'12px 16px' }}>
                  {[0,1,2].map(i => (
                    <motion.span
                      key={i}
                      style={{ width:6, height:6, borderRadius:'50%', background:'var(--neon-purple)', display:'inline-block' }}
                      animate={{ y: [0,-4,0] }}
                      transition={{ duration:0.6, delay:i*0.12, repeat:Infinity }}
                    />
                  ))}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick questions */}
            <div style={{ padding:'8px 12px', borderTop:'1px solid var(--border)', display:'flex', gap:6, overflowX:'auto', whiteSpace:'nowrap' }}>
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  style={{
                    background:'var(--bg-card)', border:'1px solid var(--border)',
                    borderRadius:'var(--radius-full)', padding:'5px 12px',
                    fontSize:'0.7rem', cursor:'pointer', fontFamily:'var(--font)',
                    color:'var(--text-secondary)', whiteSpace:'nowrap', transition:'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--neon-purple)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="chat-input-row">
              <input
                className="chat-input"
                placeholder="Ask anything..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button className="chat-send-btn" onClick={() => sendMessage()}>➤</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
