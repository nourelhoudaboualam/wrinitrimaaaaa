
import React, { useState, useRef, useEffect } from 'react';

interface EvasiveButtonProps {
  onMiss?: () => void;
}

const EvasiveButton: React.FC<EvasiveButtonProps> = ({ onMiss }) => {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isMovingRef = useRef(false);

  const moveButtonToAnotherCorner = () => {
    const parent = buttonRef.current?.closest('.kawaii-glass') as HTMLElement;
    if (!parent) return;

    const parentWidth = parent.offsetWidth;
    const parentHeight = parent.offsetHeight;
    
    // Set a predictable size for the button to calculate corners
    const btnWidth = buttonRef.current?.offsetWidth || 160;
    const btnHeight = buttonRef.current?.offsetHeight || 60;
    
    const margin = window.innerWidth < 640 ? 20 : 40;
    // Area of the card where it's safe to place the button without it leaving the card
    const topLimit = 60; 

    const corners = [
      { x: margin, y: topLimit }, // Top Left
      { x: parentWidth - btnWidth - margin, y: topLimit }, // Top Right
      { x: margin, y: parentHeight - btnHeight - margin }, // Bottom Left
      { x: parentWidth - btnWidth - margin, y: parentHeight - btnHeight - margin }, // Bottom Right
    ];

    const currentX = position?.x ?? -1000;
    const currentY = position?.y ?? -1000;

    // Filter out the current corner to force a jump to a new one
    const availableCorners = corners.filter(c => {
      const dist = Math.sqrt(Math.pow(c.x - currentX, 2) + Math.pow(c.y - currentY, 2));
      return dist > 100;
    });

    // Fallback to all corners if filter fails
    const list = availableCorners.length > 0 ? availableCorners : corners;
    const target = list[Math.floor(Math.random() * list.length)];

    // Slight randomness to make it feel more dynamic
    const jitterX = (Math.random() * 20 - 10);
    const jitterY = (Math.random() * 20 - 10);

    setPosition({ 
      x: Math.min(Math.max(margin, target.x + jitterX), parentWidth - btnWidth - margin),
      y: Math.min(Math.max(topLimit, target.y + jitterY), parentHeight - btnHeight - margin)
    });
  };

  const handleTrigger = (e: React.UIEvent | UIEvent) => {
    // Intercept everything to prevent any actual click or long press
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();

    // Use a lock to prevent recursive triggers in the same event frame
    if (isMovingRef.current) return;
    isMovingRef.current = true;

    // Disappear instantly to initiate the visual "poof"
    setIsVisible(false);

    // Call the parent to grow the Yes button simultaneously
    if (onMiss) onMiss();

    // Instantly move and reappear in the next tick
    // The setTimeout is set to 0 to ensure the transition is immediate
    setTimeout(() => {
      moveButtonToAnotherCorner();
      setIsVisible(true);
      isMovingRef.current = false; // Reset lock at 0ms as requested
    }, 0); 
  };

  useEffect(() => {
    const handleResize = () => setPosition(null);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const style: React.CSSProperties = {
    position: position ? 'absolute' : 'relative',
    left: position ? `${position.x}px` : 'auto',
    top: position ? `${position.y}px` : 'auto',
    zIndex: 50,
    opacity: isVisible ? 1 : 0,
    // Comical scale and rotation during poof for feedback
    transform: isVisible ? 'scale(1) rotate(0deg)' : 'scale(0.01) rotate(180deg)',
    // Ultra-fast transition ensures the button feels like it teleports instantly
    transition: isVisible 
      ? 'opacity 0.05s ease-out, transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
      : 'opacity 0.02s ease-in, transform 0.02s ease-in',
    pointerEvents: isVisible ? 'auto' : 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    touchAction: 'none',
    cursor: 'not-allowed'
  };

  return (
    <button
      ref={buttonRef}
      onMouseEnter={handleTrigger}
      onPointerOver={handleTrigger}
      onPointerDown={handleTrigger}
      onTouchStart={handleTrigger}
      onMouseDown={handleTrigger}
      onClick={handleTrigger}
      style={style}
      className="bratz-button px-6 py-4 sm:px-10 sm:py-5 bg-white text-black border-4 border-black font-chunky rounded-full text-lg sm:text-2xl hover:bg-black hover:text-white flex items-center justify-center gap-2 whitespace-nowrap select-none pointer-events-auto"
    >
      La al9lawi
      <span className="text-xl sm:text-3xl">🍆</span>
    </button>
  );
};

export default EvasiveButton;
