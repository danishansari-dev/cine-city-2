"use client";

// CineCity: Subtle decade district ground planes
import { useMemo } from 'react';
import * as THREE from 'three';
import type { District } from '@/types/district';

interface DistrictZonesProps {
    districts: District[];
}

export function DistrictZones({ districts }: DistrictZonesProps) {
    return (
        <group>
            {districts.map((district) => (
                <DistrictZone key={district.id} district={district} />
            ))}
        </group>
    );
}

function DistrictZone({ district }: { district: District }) {
    const geometry = useMemo(() => {
        const radius = district.radius || 200;
        return new THREE.CircleGeometry(radius, 64);
    }, [district.radius]);

    const material = useMemo(() => {
        const color = new THREE.Color(district.color_hex || '#4a6fa5');

        return new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.05,
            side: THREE.DoubleSide,
            depthWrite: false,
        });
    }, [district.color_hex]);

    return (
        <mesh
            geometry={geometry}
            material={material}
            position={[district.center_x, 0.1, district.center_z]}
            rotation={[-Math.PI / 2, 0, 0]}
        />
    );
}
