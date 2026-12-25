import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';

import Loader from '../Loader';

const Earth = () => {
    const earth = useGLTF("./planet/scene.gltf");

    return (
        <>
        <primitive
            object={earth.scene}
            scale={2.5}
            position-y={0}
            autoRotate
        />
        </>
    )
};


const EarthCanvas = () => {
    return (
        <div className="relative w-full h-full">
          <Canvas
              shadows="percentage"
              frameloop='demand'
              gl={{ preserveDrawingBuffer: true }}
              camera={{
                  fov: 45,
                  near: 0.1,
                  far: 200,
                  position: [-4, 3, 6]
              }}>
                  <Suspense fallback={null}>
                          <OrbitControls
                              autoRotate
                              enableZoom={false}
                              maxPolarAngle={Math.PI / 2}
                              minPolarAngle={Math.PI / 2}
                          />
                          <Earth />
                      </Suspense>
              </Canvas>
          <Loader />
        </div>
    );
};

export default EarthCanvas;