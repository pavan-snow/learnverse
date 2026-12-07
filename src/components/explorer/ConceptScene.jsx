import { OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { Component, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ConceptPartMesh } from './ConceptPartMesh';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="lv-webgl-fallback" role="status">
          <strong>3D WebGL Preview Unavailable</strong>
          <p>
            Your current browser context blocked WebGL rendering. You can still
            inspect every model component using the selector pills below.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function SceneRig({ model, cameraCommand }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    const [cx, cy, cz] = model.defaultCamera.position;
    const [tx, ty, tz] = model.defaultCamera.target;
    camera.position.set(cx, cy, cz);
    if (controls) {
      controls.target.set(tx, ty, tz);
      controls.update();
    } else {
      camera.lookAt(tx, ty, tz);
    }
  }, [model, camera]);

  useEffect(() => {
    if (!cameraCommand) return;
    const controls = controlsRef.current;
    if (!controls) return;

    if (cameraCommand.type === 'reset') {
      const [cx, cy, cz] = model.defaultCamera.position;
      const [tx, ty, tz] = model.defaultCamera.target;
      camera.position.set(cx, cy, cz);
      controls.target.set(tx, ty, tz);
      controls.update();
      return;
    }

    const offset = camera.position.clone().sub(controls.target);

    if (cameraCommand.type === 'zoomIn') {
      const nextLength = Math.max(2.2, offset.length() * 0.82);
      offset.setLength(nextLength);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    } else if (cameraCommand.type === 'zoomOut') {
      const nextLength = Math.min(11.5, offset.length() * 1.22);
      offset.setLength(nextLength);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    } else if (cameraCommand.type === 'rotateLeft' || cameraCommand.type === 'rotateRight') {
      const angle = cameraCommand.type === 'rotateLeft' ? Math.PI / 8 : -Math.PI / 8;
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    }
  }, [cameraCommand, camera, model]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={2.2}
      maxDistance={11.5}
    />
  );
}

function OrbitGuides({ parts }) {
  const orbitingParts = parts.filter((part) => part.orbitRadius);
  if (orbitingParts.length === 0) return null;

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {orbitingParts.map((part) => (
        <mesh key={`orbit-${part.id}`}>
          <ringGeometry args={[part.orbitRadius - 0.015, part.orbitRadius + 0.015, 72]} />
          <meshBasicMaterial color="#60a5fa" transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

export function ConceptScene({
  model,
  selectedPartId,
  autoAnimate,
  cameraCommand,
  onSelectPart,
}) {
  const hasSelection = Boolean(selectedPartId);

  return (
    <WebGLErrorBoundary>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 45, near: 0.1, far: 100, position: model.defaultCamera.position }}
        onPointerMissed={() => onSelectPart(null)}
        className="lv-r3f-canvas"
        style={{ width: '100%', height: '100%' }}
      >
        <color attach="background" args={['#060d20']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 6, 5]} intensity={1.4} color="#e0f2fe" castShadow />
        <directionalLight position={[-5, 3, -4]} intensity={0.85} color="#a855f7" />
        <pointLight position={[0, -2, 3]} intensity={0.45} color="#38bdf8" />

        <gridHelper args={[12, 16, '#1e3a8a', '#0f1c3f']} position={[0, -2.05, 0]} />
        <OrbitGuides parts={model.parts} />

        <group>
          {model.parts.map((part) => (
            <ConceptPartMesh
              key={part.id}
              part={part}
              isSelected={selectedPartId === part.id}
              hasSelection={hasSelection}
              autoAnimate={autoAnimate}
              onSelect={onSelectPart}
            />
          ))}
        </group>

        <SceneRig model={model} cameraCommand={cameraCommand} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
