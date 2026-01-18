
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrthographicCamera, Stars, Environment, Float } from '@react-three/drei';
import * as THREE from 'three';
import { Block, FallingBlock, GameState, Direction } from '../types';
import { 
  BLOCK_HEIGHT, 
  INITIAL_WIDTH, 
  INITIAL_DEPTH, 
  BASE_SPEED, 
  MAX_SPEED_MULTIPLIER, 
  SPEED_INCREMENT_STEP, 
  MIN_WIDTH_PERCENTAGE,
  getRandomColor
} from '../constants';

interface GameCanvasProps {
  gameState: GameState;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}

const GameScene: React.FC<GameCanvasProps> = ({ gameState, onGameOver, onScoreUpdate }) => {
  const { viewport } = useThree();
  
  // Game state refs for the loop
  const blocksRef = useRef<Block[]>([
    { id: 'base', x: 0, y: 0, z: 0, width: INITIAL_WIDTH, depth: INITIAL_DEPTH, color: '#f0f0f0' }
  ]);
  const [blocks, setBlocks] = useState<Block[]>(blocksRef.current);
  const [fallingBlocks, setFallingBlocks] = useState<FallingBlock[]>([]);
  
  const activeBlockRef = useRef<Block | null>(null);
  const [activeBlock, setActiveBlock] = useState<Block | null>(null);
  
  const directionRef = useRef<Direction>(Direction.X);
  const movementRef = useRef<number>(0);
  const speedMultiplierRef = useRef<number>(1);
  const isMovingForwardRef = useRef<boolean>(true);
  
  const cameraTargetY = useRef<number>(0);

  // Reset Game
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      blocksRef.current = [
        { id: 'base', x: 0, y: 0, z: 0, width: INITIAL_WIDTH, depth: INITIAL_DEPTH, color: '#444' }
      ];
      setBlocks(blocksRef.current);
      setFallingBlocks([]);
      speedMultiplierRef.current = 1;
      cameraTargetY.current = 0;
      onScoreUpdate(0);
      spawnBlock();
    }
  }, [gameState]);

  const spawnBlock = () => {
    const topBlock = blocksRef.current[blocksRef.current.length - 1];
    const newDir = directionRef.current === Direction.X ? Direction.Z : Direction.X;
    directionRef.current = newDir;
    
    const startPos = 10 * (isMovingForwardRef.current ? -1 : 1);
    
    const newBlock: Block = {
      id: Math.random().toString(),
      x: newDir === Direction.X ? startPos : topBlock.x,
      y: topBlock.y + BLOCK_HEIGHT,
      z: newDir === Direction.Z ? startPos : topBlock.z,
      width: topBlock.width,
      depth: topBlock.depth,
      color: getRandomColor(),
    };
    
    activeBlockRef.current = newBlock;
    setActiveBlock(newBlock);
    movementRef.current = startPos;
  };

  const placeBlock = () => {
    if (!activeBlockRef.current || gameState !== GameState.PLAYING) return;
    
    const current = activeBlockRef.current;
    const previous = blocksRef.current[blocksRef.current.length - 1];
    const dir = directionRef.current;
    
    let isGameOver = false;
    let newWidth = current.width;
    let newDepth = current.depth;
    let newX = current.x;
    let newZ = current.z;

    const diff = dir === Direction.X ? current.x - previous.x : current.z - previous.z;
    const absDiff = Math.abs(diff);
    const overlap = (dir === Direction.X ? current.width : current.depth) - absDiff;

    if (overlap <= 0) {
      // Complete miss
      isGameOver = true;
    } else {
      // Partially hit
      if (dir === Direction.X) {
        newWidth = overlap;
        newX = previous.x + diff / 2;
      } else {
        newDepth = overlap;
        newZ = previous.z + diff / 2;
      }

      // Check if width is too small (20%)
      const originalDimension = dir === Direction.X ? INITIAL_WIDTH : INITIAL_DEPTH;
      if (overlap < originalDimension * MIN_WIDTH_PERCENTAGE) {
        isGameOver = true;
      }
    }

    if (isGameOver) {
      // Add the final block as a falling block for visual effect
      setFallingBlocks(prev => [...prev, { ...current, velocity: 0 }]);
      activeBlockRef.current = null;
      setActiveBlock(null);
      onGameOver(blocksRef.current.length - 1);
      return;
    }

    // Success placement
    const placedBlock: Block = {
      ...current,
      x: newX,
      z: newZ,
      width: newWidth,
      depth: newDepth,
    };

    // Handle the "Cut" part falling off
    if (absDiff > 0.05) {
        const cutWidth = dir === Direction.X ? absDiff : newWidth;
        const cutDepth = dir === Direction.Z ? absDiff : newDepth;
        const cutX = dir === Direction.X ? (current.x + (current.x > previous.x ? newWidth/2 + absDiff/2 : -newWidth/2 - absDiff/2)) : newX;
        const cutZ = dir === Direction.Z ? (current.z + (current.z > previous.z ? newDepth/2 + absDiff/2 : -newDepth/2 - absDiff/2)) : newZ;
        
        setFallingBlocks(prev => [...prev, {
            id: `fall-${Date.now()}`,
            x: cutX,
            y: current.y,
            z: cutZ,
            width: cutWidth,
            depth: cutDepth,
            color: current.color,
            velocity: 0
        }]);
    }

    blocksRef.current = [...blocksRef.current, placedBlock];
    setBlocks(blocksRef.current);
    onScoreUpdate(blocksRef.current.length - 1);
    
    // Update speed
    if (blocksRef.current.length % SPEED_INCREMENT_STEP === 0) {
      speedMultiplierRef.current = Math.min(speedMultiplierRef.current + 0.2, MAX_SPEED_MULTIPLIER);
    }

    cameraTargetY.current = placedBlock.y;
    spawnBlock();
  };

  // Global click handler to stop block
  useEffect(() => {
    const handleDown = (e: MouseEvent | TouchEvent | KeyboardEvent) => {
        if (gameState === GameState.PLAYING) {
            placeBlock();
        }
    };
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('keydown', (e) => { if(e.code === 'Space') handleDown(e as any); });
    return () => {
        window.removeEventListener('mousedown', handleDown);
    };
  }, [gameState]);

  useFrame((state, delta) => {
    // 1. Move active block
    if (activeBlockRef.current && gameState === GameState.PLAYING) {
      const speed = BASE_SPEED * speedMultiplierRef.current;
      if (isMovingForwardRef.current) {
        movementRef.current += speed;
        if (movementRef.current > 10) isMovingForwardRef.current = false;
      } else {
        movementRef.current -= speed;
        if (movementRef.current < -10) isMovingForwardRef.current = true;
      }

      if (directionRef.current === Direction.X) {
        activeBlockRef.current.x = movementRef.current;
      } else {
        activeBlockRef.current.z = movementRef.current;
      }
      setActiveBlock({ ...activeBlockRef.current });
    }

    // 2. Update falling blocks
    if (fallingBlocks.length > 0) {
      setFallingBlocks(prev => prev.map(b => ({
        ...b,
        y: b.y - b.velocity,
        velocity: b.velocity + 0.02
      })).filter(b => b.y > -20));
    }

    // 3. Smooth Camera Follow
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, cameraTargetY.current + 10, 0.1);
    state.camera.lookAt(0, cameraTargetY.current, 0);
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 20, 10]} intensity={1} />
      <directionalLight position={[-10, 20, -10]} intensity={0.5} />
      
      {/* Static Blocks */}
      {blocks.map((block) => (
        <mesh key={block.id} position={[block.x, block.y, block.z]}>
          <boxGeometry args={[block.width, BLOCK_HEIGHT, block.depth]} />
          <meshStandardMaterial color={block.color} />
        </mesh>
      ))}

      {/* Active Moving Block */}
      {activeBlock && (
        <mesh position={[activeBlock.x, activeBlock.y, activeBlock.z]}>
          <boxGeometry args={[activeBlock.width, BLOCK_HEIGHT, activeBlock.depth]} />
          <meshStandardMaterial color={activeBlock.color} />
        </mesh>
      )}

      {/* Falling debris */}
      {fallingBlocks.map((block) => (
        <mesh key={block.id} position={[block.x, block.y, block.z]}>
          <boxGeometry args={[block.width, BLOCK_HEIGHT, block.depth]} />
          <meshStandardMaterial color={block.color} transparent opacity={0.8} />
        </mesh>
      ))}

      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
    </>
  );
};

const GameCanvas: React.FC<GameCanvasProps> = (props) => {
  return (
    <Canvas shadows dpr={[1, 2]}>
      <OrthographicCamera
        makeDefault
        position={[10, 10, 10]}
        zoom={50}
        near={0.1}
        far={1000}
      />
      <GameScene {...props} />
    </Canvas>
  );
};

export default GameCanvas;
