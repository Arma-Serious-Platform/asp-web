type SideGear = { weaponry: unknown[]; uniform: unknown[] };

/** Що є в місії бодай в однієї сторони: озброєння, уніформа чи обидва. Від цього залежить назва вкладки. */
export const getMissionGear = (sides: SideGear[]) => {
  const hasWeaponry = sides.some(side => side.weaponry.length > 0);
  const hasUniform = sides.some(side => side.uniform.length > 0);

  return {
    hasWeaponry,
    hasUniform,
    label: hasWeaponry === hasUniform ? 'Озброєння та уніформа' : hasWeaponry ? 'Озброєння' : 'Уніформа',
  };
};
