"use client";

// CineCity: Cinematic night lighting rig
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function CityAmbience() {
    const sunRef = useRef<THREE.DirectionalLight>(null);

    // Subtle sun rotation for dynamic shadows
    useFrame(({ clock }) => {
        if (sunRef.current) {
            const time = clock.getElapsedTime() * 0.05;
            sunRef.current.position.x = Math.sin(time) * 300;
            sunRef.current.position.z = Math.cos(time) * 300;
        }
    });

    return (
        <>
            {/* Ambient base light */}
            <ambientLight intensity={0.3} color="#4060b0" />

            {/* Main directional light (moon/sun) */}
            <directionalLight
                ref={sunRef}
                position={[300, 200, -200]}
                intensity={0.6}
                color="#7090d0"
                castShadow={false}
            />

            {/* Fill light from opposite side */}
            <directionalLight
                position={[-200, 100, 200]}
                intensity={0.2}
                color="#304080"
            />

            {/* Hemisphere light for sky/ground gradient */}
            <hemisphereLight
                intensity={0.4}
                color="#5080a0"
                groundColor="#202830"
            />

            {/* Subtle point light at city center for glow */}
            <pointLight
                position={[0, 50, 0]}
                intensity={0.3}
                distance={500}
                color="#6090e0"
            />

            {/* Fog for depth */}
            <fog attach="fog" args={['#0a1428', 400, 3500]} />
        </>
    );
}
