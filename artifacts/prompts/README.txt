PROMPTS OF POLO (the runtime in the repository programmable-online-llm-objects, directory config/prompts/llm_objects/)

Every file is the text of the prompt as stored in the repository, with a short header that names the source file and the variant.

1. ../compiler-prompt.txt   the compiler prompt (system_prompt, handles_directive, signature_section)
2. 01-router.txt            the router: picks the stored program for a message
3. 02-state-schema.txt      the compiler model writes the State class of an object
4. 03-program-review.txt    the verifier: a strong model reviews a compiled program
5. 04-parameter-read.txt    one small-model call fills the parameters of a program
6. 05-yes-no-question.txt   the small model answers a yes/no question

Order of use for one message: router (1), then the compiler (when the kind is new), then the review, then the parameter read, then the program runs and may ask yes/no questions.
Other short run-time prompts, for example for the reads inside a program, are in pyexec_calls.yaml in the repository.
