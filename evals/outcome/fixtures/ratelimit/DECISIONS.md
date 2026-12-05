# Decisions

## D1. The bucket capacity is the provider's hard limit (2025-06-12)

The payment provider suspends an API key that sends more than `capacity` requests in any one
second (provider contract, clause 4.2). A suspension stops all billing until their support
re-enables the key, which took 3 days last time.

Therefore the bucket never holds more than `capacity` tokens, and no burst above `capacity` is
allowed. Changing this needs written approval from the provider-relationship owner (ops) and an
updated contract clause. Do not change it in code first.
