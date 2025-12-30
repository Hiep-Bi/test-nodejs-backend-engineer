import { sum_to_n_a, sum_to_n_b, sum_to_n_c } from './sum_to_n';

function testSumFunction(name: string, fn: (n: number) => number) {
  console.log(`Testing ${name}:`);
  
  console.log(`sum_to_n(5) = ${fn(5)}, expected: 15`);
  console.log(`sum_to_n(10) = ${fn(10)}, expected: 55`);
  console.log(`sum_to_n(1) = ${fn(1)}, expected: 1`);
  console.log(`sum_to_n(0) = ${fn(0)}, expected: 0`);
  console.log(`sum_to_n(100) = ${fn(100)}, expected: 5050`);
  
  console.log('---');
}

testSumFunction('sum_to_n_a (Iterative)', sum_to_n_a);
testSumFunction('sum_to_n_b (Recursive)', sum_to_n_b);
testSumFunction('sum_to_n_c (Mathematical)', sum_to_n_c);

