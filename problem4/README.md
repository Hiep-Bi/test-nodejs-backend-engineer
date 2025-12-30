# Problem 4: Three ways to sum to n

## Implementation Details

### sum_to_n_a - Iterative Approach
Time Complexity: O(n)
Space Complexity: O(1)
Description: Uses a simple for loop to iterate from 1 to n and accumulate the sum. Straightforward and easy to understand.

### sum_to_n_b - Recursive Approach
Time Complexity: O(n)
Space Complexity: O(n) due to call stack
Description: Uses recursion to break down the problem into smaller subproblems. More elegant but requires additional memory for the call stack. May cause stack overflow for very large values of n.

### sum_to_n_c - Mathematical Formula
Time Complexity: O(1)
Space Complexity: O(1)
Description: Uses the mathematical formula for the sum of first n natural numbers: n*(n+1)/2. This is the most efficient approach with constant time and space complexity. However, assumes n is a positive integer.

