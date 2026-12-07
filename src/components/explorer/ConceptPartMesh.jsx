import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';

function renderGeometry(type, args) {
  switch (type) {
    case 'box':
      return <boxGeometry args={args} />;
    case 'cylinder':
      return <cylinderGeometry args={args} />;
    case 'torus':
      return <torusGeometry args={args} />;
    case 'cone':
      return <coneGeometry args={args} />;
    case 'icosahedron':
      return <icosahedronGeometry args={args} />;
    case 'sphere':
    default:
      return <sphereGeometry args={args} />;
  }
}

export function ConceptPartMesh({
  part,
  isSelected,
  hasSelection,
  autoAnimate,
  onSelect,
}) {
  const groupRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = state.clock.getElapsedTime();

    if (part.animate === 'orbit' && part.orbitRadius) {
      const speed = autoAnimate ? part.orbitSpeed || 0.4 : 0;
      const angle = (part.initialAngle || 0) + elapsed * speed;
      group.position.x = Math.cos(angle) * part.orbitRadius;
      group.position.z = Math.sin(angle) * part.orbitRadius;
      group.position.y = Math.sin(angle * 2) * 0.06;
    } else if (autoAnimate && part.animate === 'spin') {
      group.rotation.y += delta * 0.45;
    } else if (autoAnimate && part.animate === 'spinZ') {
      group.rotation.z -= delta * 1.4;
    } else if (autoAnimate && part.animate === 'pulse') {
      const pulse = 1 + Math.sin(elapsed * 2.6) * 0.03;
      group.scale.setScalar(isSelected ? pulse * 1.05 : pulse);
      return;
    }

    const targetScale = isSelected ? 1.06 : hovered ? 1.03 : 1;
    group.scale.setScalar(targetScale);
  });

  const baseColor = isSelected || hovered ? part.highlightColor || part.color : part.color;
  const emissiveColor = isSelected
    ? part.color
    : hovered
      ? part.color
      : part.emissive || '#000000';
  const emissiveIntensity = isSelected ? 0.55 : hovered ? 0.32 : part.emissive ? 0.45 : 0;

  const baseOpacity = part.opacity ?? 1;
  const resolvedOpacity =
    hasSelection && !isSelected && !hovered ? Math.min(baseOpacity, 0.45) : baseOpacity;
  const isTransparent = Boolean(part.transparent) || resolvedOpacity < 1;

  const initialPosition = part.groupPosition
    ? part.groupPosition
    : part.animate === 'orbit' && part.orbitRadius
      ? [
          Math.cos(part.initialAngle || 0) * part.orbitRadius,
          0,
          Math.sin(part.initialAngle || 0) * part.orbitRadius,
        ]
      : [0, 0, 0];

  return (
    <group
      ref={groupRef}
      position={initialPosition}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(part.id);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        setHovered(false);
      }}
    >
      {part.meshes.map((meshSpec, idx) => (
        <mesh
          key={`${part.id}-${idx}`}
          position={meshSpec.position || [0, 0, 0]}
          rotation={meshSpec.rotation || [0, 0, 0]}
          scale={meshSpec.scale || [1, 1, 1]}
          castShadow
          receiveShadow
        >
          {renderGeometry(meshSpec.type, meshSpec.args)}
          <meshStandardMaterial
            color={baseColor}
            emissive={emissiveColor}
            emissiveIntensity={emissiveIntensity}
            roughness={0.32}
            metalness={0.22}
            transparent={isTransparent}
            opacity={resolvedOpacity}
            wireframe={Boolean(meshSpec.wireframe)}
          />
        </mesh>
      ))}
    </group>
  );
}
