# @fnet/form-matrix

The Flownet form for a question that asks the same thing about several things, each on a
line with the same choices.

```yaml
- satisfied:
    form: npm:@fnet/form-matrix
    props:
      title: How satisfied are you?
      input:
        rows: [Delivery, Price, Support]
        columns: [Not at all, A little, Mostly, Very]
        required: true
    result: satisfied        # { Delivery: 'Very', Price: 'Mostly', Support: 'Very' }
```

- Every choice says what it is: there is no row of headings to look back at, and no table
  that shrinks on a phone. At a desk the words of a line stand beside its choices, on a
  phone above them.
- `multiple: true` lets several choices be picked in a line.
- `required: true` asks for an answer in every line, and says which one is missing.
- The answer is an object: each line with the choice picked in it.

The reference:
[.justai/expert/reference/form-matrix.md](https://github.com/fnetai/form-matrix/blob/main/.justai/expert/reference/form-matrix.md).
