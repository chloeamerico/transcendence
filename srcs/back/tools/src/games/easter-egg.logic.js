// will seee 

function solveSystem() {
  const sum = 3;
  const product = 3;

  const discriminant = sum * sum - 4 * product;

  if (discriminant < 0) {
    return {
      hasRealSolutions: false,
      solutions: []
    };
  }

  const sqrtD = Math.sqrt(discriminant);

  const x1 = (sum + sqrtD) / 2;
  const y1 = sum - x1;

  const x2 = (sum - sqrtD) / 2;
  const y2 = sum - x2;

  return {
    hasRealSolutions: true,
    discriminant,
    solutions: [
      { x: x1, y: y1 },
      { x: x2, y: y2 }
    ]
  };
}

function isInteger(n) {
  return Number.isInteger(n);
}

function isNatural(n) {
  return Number.isInteger(n) && n >= 0;
}

function isRationalFromThisSystem(discriminant) {
  const sqrtD = Math.sqrt(discriminant);
  return Number.isInteger(sqrtD);
}

function classifySolutions() {
  const result = solveSystem();

  if (!result.hasRealSolutions) {
    return {
      ...result,
      classification: {
        real: false,
        rational: false,
        irrational: false,
        integer: false,
        natural: false
      }
    };
  }

  const rational = isRationalFromThisSystem(result.discriminant);
  const allIntegers = result.solutions.every(
    (sol) => isInteger(sol.x) && isInteger(sol.y)
  );
  const allNaturals = result.solutions.every(
    (sol) => isNatural(sol.x) && isNatural(sol.y)
  );

  return {
    ...result,
    classification: {
      real: true,
      rational,
      irrational: !rational,
      integer: allIntegers,
      natural: allNaturals
    },
    explanation: rational
      ? "The discriminant is a perfect square, so the solutions are rational."
      : "The discriminant is not a perfect square, so the real solutions are irrational."
  };
}

module.exports = {
  solveSystem,
  classifySolutions,
  isInteger,
  isNatural,
  isRationalFromThisSystem
};
