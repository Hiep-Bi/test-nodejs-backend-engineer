// Iterative approach - Time: O(n), Space: O(1)
function sum_to_n_a(n: number): number {
  let sum = 0;
  for (let i = 1; i <= n; i++) {
    sum += i;
  }
  return sum;
}

// Recursive approach - Time: O(n), Space: O(n) due to call stack
function sum_to_n_b(n: number): number {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  return n + sum_to_n_b(n - 1);
}

// Mathematical formula - Time: O(1), Space: O(1)
function sum_to_n_c(n: number): number {
  return (n * (n + 1)) / 2;
}

export { sum_to_n_a, sum_to_n_b, sum_to_n_c };

