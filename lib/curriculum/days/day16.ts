import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day16: Lesson = {
  day: 16,
  week: 4,
  title: "Artificial intelligence fundamentals",
  subtitle: "Understand what a model learns, how training differs from inference, and how to judge whether it works.",
  domains: ["ai"],
  minutes: 120,
  objectives: [
    "Explain the difference between a hand-written rule and a learned model.",
    "Distinguish training from inference and identify features and labels in a dataset.",
    "Compare supervised, unsupervised, and reinforcement learning with concrete examples.",
    "Evaluate a classifier with accuracy, a majority baseline, and a train/test split.",
    "Recognize overfitting and choose where AI belongs in a product flow.",
  ],
  prerequisites: ["Day 15: full-stack data flow and loading/error states", "Python functions, lists, and dictionaries"],
  why: "AI products fail for ordinary reasons: the model learned the wrong pattern, the evaluation hid a weakness, or the team never defined what success meant. Knowing the fundamentals lets you ask better questions, read model results honestly, and place AI only where it improves a real user outcome.",
  analogy:
    "A student preparing for an exam studies past papers. Training is the study phase: the student sees many questions with answer keys and adjusts their approach. Inference is the exam itself: a new question appears and the student answers from what they learned. Features are the clues in the question, labels are the correct answers, and a student who memorized the exact past papers but cannot handle a new question has overfit.",
  simpler:
    "Machine learning gives a program examples instead of hand-written rules. Training adjusts the program from those examples; inference uses the adjusted program on new input. Accuracy only means something when you test on examples the program did not see during training.",
  telugu:
    "Machine learning అంటే ఉదాహరణల నుండి pattern నేర్చుకోవడం. Training అనేది data నుండి నేర్చుకునే దశ, inference అనేది కొత్త input కు prediction ఇచ్చే దశ. Features అంటే input లోని సమాచారం, labels అంటే సరైన answer.",
  realProduct:
    "A spam filter learns from millions of messages marked spam or not spam. At runtime it scores a new email in milliseconds. If the team measured accuracy only on messages the filter had already seen, the reported number would be meaningless and real users would lose important mail.",
  sections: [
    {
      id: "d16-s1",
      title: "Rules, learning, and the shape of a model",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Traditional software follows rules a person writes. **Machine learning** flips part of that process: you provide examples, and a training algorithm adjusts internal numbers called **parameters** until the model's outputs match the examples closely.\n\nA **model** is a function with learned parameters. **Training** changes those parameters on a dataset and is usually slow and expensive. **Inference** uses the trained parameters to answer a new input and is usually fast. The lifecycle is the same for a small decision tree or a large language model: define the task, collect examples, train or select a model, evaluate on unseen data, then deploy and monitor.",
        },
        {
          type: "diagram",
          id: "ai-model",
          caption: "Training adjusts a model from examples; inference applies the trained model to new input.",
        },
        {
          type: "code",
          language: "python",
          title: "A hand-written rule with features and labels",
          code:
            'examples = [\n    {"hours_studied": 1, "passed": False},\n    {"hours_studied": 2, "passed": False},\n    {"hours_studied": 3, "passed": True},\n    {"hours_studied": 5, "passed": True},\n]\n\ndef predict(hours):\n    return hours >= 3\n\nfor row in examples:\n    guess = predict(row["hours_studied"])\n    print(row["hours_studied"], guess, row["passed"])',
          output: "1 False False\n2 False False\n3 True True\n5 True True",
          explanation:
            "hours_studied is the feature, passed is the label, and predict is inference. The threshold 3 was chosen by a person here. A learning algorithm would choose it by trying values and measuring the error against the labels.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Not every AI product trains a model",
          content:
            "Many products call a pre-trained model through an API. You still need the same literacy: know what the model was trained on, what it predicts, how it is evaluated, and what happens when it is wrong.",
        },
        {
          type: "check",
          question: mcq(
            "d16-c1",
            "Training vs inference",
            "ai",
            "Which activity is inference?",
            [
              "Adjusting parameters by comparing predictions with labels",
              "Producing a prediction for a new input using an already trained model",
              "Collecting raw data from users",
              "Choosing a color palette for the interface",
            ],
            1,
            "Inference applies a trained model to new input. Adjusting parameters from labeled examples is training.",
          ),
        },
      ],
    },
    {
      id: "d16-s2",
      title: "Features, labels, and kinds of learning",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **feature** is a measurable input such as word counts, account age, or hours studied. A **label** is the correct answer you want to predict, such as spam or not spam. **Supervised learning** needs both. A category label makes the task **classification**; a numeric label makes it **regression**.\n\n**Unsupervised learning** receives features without labels and looks for structure, such as grouping similar customers. **Reinforcement learning** learns by taking actions and receiving rewards or penalties over time. If nobody has labeled the outcomes, supervised learning is not available yet. Create labels deliberately or choose an unsupervised approach and accept a different kind of result.",
        },
        {
          type: "table",
          headers: ["Approach", "Needs labels?", "Typical output", "Product example"],
          rows: [
            ["Supervised classification", "Yes", "A category", "Spam or not spam"],
            ["Supervised regression", "Yes", "A number", "Estimated delivery time"],
            ["Unsupervised clustering", "No", "Groups of similar items", "Grouping learners by study habits"],
            ["Reinforcement learning", "No, uses rewards", "A policy of actions", "Game agent or robot control"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Labels set the ceiling",
          content:
            "If human labelers disagree, or a historical label reflects an old policy, the model learns that inconsistency. No algorithm repair fixes a label problem. Inspect a sample of labels by hand before trusting any score.",
        },
        {
          type: "check",
          question: mcq(
            "d16-c2",
            "Learning types",
            "ai",
            "A team has 20,000 support messages and wants to predict whether each new message is urgent. Which approach fits best?",
            [
              "Unsupervised clustering, because there are many messages",
              "Supervised classification, because past messages can be labeled urgent or not",
              "Reinforcement learning, because the model should act",
              "No model, because text cannot be a feature",
            ],
            1,
            "The task predicts a category and labeled examples can be created. That is supervised classification.",
          ),
        },
      ],
    },
    {
      id: "d16-s3",
      title: "Evaluation: accuracy, baselines, and overfitting",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "**Accuracy** is correct predictions divided by total predictions. It is easy to mislead: if 95% of emails are not spam, a filter that always says not spam is 95% accurate and useless. Always compare against a **baseline**, usually the most common label.\n\nMeasure on data the model did not see during training. Split labeled data into a **training set** and a **test set** before tuning. Testing on training data measures memorization, not generalization.\n\n**Overfitting** means the model learned noise in the training examples: training accuracy is high and test accuracy is much lower. **Underfitting** means the model is too simple: both scores are low. More data and simpler models reduce overfitting; better features and a stronger model reduce underfitting.",
        },
        {
          type: "code",
          language: "python",
          title: "Accuracy and a majority baseline",
          code:
            'def accuracy(actual, predicted):\n    if not actual:\n        return 0.0\n    correct = sum(1 for a, p in zip(actual, predicted) if a == p)\n    return correct / len(actual)\n\nactual = ["yes", "no", "yes", "yes", "no"]\npredicted = ["yes", "yes", "yes", "no", "no"]\nmajority = max(set(actual), key=actual.count)\nbaseline = [majority] * len(actual)\n\nprint(f"Model accuracy: {accuracy(actual, predicted):.2f}")\nprint(f"Majority class: {majority}")\nprint(f"Baseline accuracy: {accuracy(actual, baseline):.2f}")',
          output: "Model accuracy: 0.60\nMajority class: yes\nBaseline accuracy: 0.60",
          explanation:
            "The model matches three of five examples. The baseline predicts yes every time and also matches three of five. The model has not demonstrated any advantage on this small sample.",
        },
        {
          type: "check",
          question: fillq(
            "d16-c3",
            "Overfitting",
            "ai",
            "A model scores 98% on training data and 61% on test data. This is a sign of ____.",
            ["overfitting", "overfit"],
            "A large gap between training and test performance indicates overfitting. The model learned details that do not generalize.",
          ),
        },
      ],
    },
    {
      id: "d16-s4",
      title: "Where AI fits in a product",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "AI is a component inside a product, not the product itself. Start with the user decision you want to improve and the evidence that would prove improvement. Build a non-AI baseline first when possible; a keyword search or a simple form may solve enough of the problem at far lower cost.\n\nThen design the surrounding system. What happens while the model runs, and when it is wrong, slow, or unavailable? Who reviews high-stakes decisions? What data leaves your server? A model with 85% accuracy can still be a good product if errors are cheap to correct and uncertainty is never hidden. After launch, monitor drift, errors, latency, and cost, then retire the model when a simpler approach does the job better.",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption: "AI belongs inside a normal product loop: define, build, measure, learn, and revise.",
        },
        {
          type: "realWorld",
          content:
            "A career roadmap generator is a product, not a model. The form validates the goal and weekly time, the server builds a constrained prompt, the model returns structured phases, and the interface renders them with a clear note that the plan is educational guidance. If generation fails, the form keeps the user's input and offers a retry.",
        },
        {
          type: "check",
          question: mcq(
            "d16-c4",
            "AI product placement",
            "ai",
            "What should a team establish before adding a model to a product?",
            [
              "The largest available model and a public leaderboard rank",
              "A clear user decision, a success metric, and a simple baseline",
              "A guarantee that the model will never be wrong",
              "A plan to hide errors so users trust the product",
            ],
            1,
            "A product decision, a measurable goal, and a baseline define whether AI adds value. No model can guarantee zero errors.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Accuracy and a majority baseline",
      language: "python",
      code:
        'def accuracy(actual, predicted):\n    if not actual:\n        return 0.0\n    correct = 0\n    for a, p in zip(actual, predicted):\n        if a == p:\n            correct += 1\n    return correct / len(actual)\n\nactual = ["spam", "ham", "ham", "spam", "ham", "ham"]\npredicted = ["spam", "ham", "spam", "spam", "ham", "ham"]\nmajority = max(set(actual), key=actual.count)\nbaseline = [majority] * len(actual)\n\nprint(f"Model: {accuracy(actual, predicted):.2f}")\nprint(f"Baseline ({majority}): {accuracy(actual, baseline):.2f}")',
      output: "Model: 0.83\nBaseline (ham): 0.67",
      walkthrough: [
        "zip pairs each actual label with the prediction at the same position.",
        "Four of six predictions match, so the model scores 0.83.",
        "The majority label is ham, and the baseline scores 0.67. The sample is only six rows, so this is not proof.",
      ],
    },
    {
      title: "A train/test split reveals generalization",
      language: "python",
      code:
        'data = [\n    (1, "fail"), (2, "fail"), (3, "pass"), (4, "pass"),\n    (5, "pass"), (6, "pass"), (7, "fail"), (8, "pass"),\n]\ntrain = data[:6]\ntest = data[6:]\n\ndef best_threshold(rows):\n    best_t, best_correct = 0, -1\n    for t in range(0, 10):\n        correct = sum(1 for h, label in rows if (h >= t) == (label == "pass"))\n        if correct > best_correct:\n            best_t, best_correct = t, correct\n    return best_t\n\nthreshold = best_threshold(train)\ntrain_correct = sum(1 for h, label in train if (h >= threshold) == (label == "pass"))\ntest_correct = sum(1 for h, label in test if (h >= threshold) == (label == "pass"))\nprint(f"Chosen threshold: {threshold}")\nprint(f"Train hits: {train_correct}/{len(train)}")\nprint(f"Test hits: {test_correct}/{len(test)}")',
      output: "Chosen threshold: 3\nTrain hits: 6/6\nTest hits: 1/2",
      walkthrough: [
        "The first six rows become the training set and the last two become the test set.",
        "The loop tries thresholds from 0 to 9 and keeps the one with the most training matches.",
        "A threshold of 3 matches all six training rows but misses the hour-7 failure in the test set.",
        "One correct answer out of two is noisy; never judge a model from one tiny split.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Evaluating the model on the same rows used to train it.",
      why: "The score measures memorization. A model can score near 100% and still fail on every new user.",
      fix: "Split the data into training and test sets before tuning, and keep the test set untouched until the final check.",
    },
    {
      mistake: "Reporting accuracy without a baseline on imbalanced data.",
      why: "A rare positive class lets a model look strong by always predicting the common class.",
      fix: "Compare with the majority baseline and report precision, recall, or a confusion matrix for the positive class.",
    },
    {
      mistake: "Treating a prediction as a confirmed fact.",
      why: "Every model has failure modes, and errors become expensive when the interface presents output as certainty.",
      fix: "Validate output, show uncertainty, allow correction, and require human review for high-stakes decisions.",
    },
  ],
  guidedPractice: {
    title: "Measure a classifier before trusting it",
    steps: [
      "Create two lists with ten binary labels and ten predictions, keeping them the same length.",
      "Write an accuracy function and print the result to two decimal places.",
      "Compute the majority class and the baseline accuracy.",
      "Split both lists into a training portion and a test portion.",
      "Compare model accuracy with baseline accuracy on the test portion only.",
      "Write two sentences explaining whether the model has earned trust and what evidence is missing.",
    ],
  },
  exercise: exercise({
    id: "d16-accuracy-helper",
    kind: "code",
    title: "Function: accuracy and majority class check",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(actual, predicted) that returns the number of correct predictions, the total count, and accuracy as a whole-number percentage.",
    requirements: [
      "Compare values at the same index using zip.",
      "Return a dictionary with keys correct, total, and accuracy_percent.",
      "Compute accuracy_percent as round(correct / total * 100) when total is greater than zero.",
      "Return 0 for correct and accuracy_percent when both lists are empty.",
      "Do not use any machine learning library.",
    ],
    starter:
      'def solve(actual, predicted):\n    total = len(actual)\n    correct = 0\n    # Count matches and calculate the percentage\n    return {"correct": correct, "total": total, "accuracy_percent": 0}\n',
    solution:
      'def solve(actual, predicted):\n    total = len(actual)\n    correct = 0\n    for a, p in zip(actual, predicted):\n        if a == p:\n            correct += 1\n    percent = round(correct / total * 100) if total else 0\n    return {"correct": correct, "total": total, "accuracy_percent": percent}\n',
    tests: [
      functionTest(
        "Two of four correct",
        [["cat", "dog", "cat", "cat"], ["cat", "cat", "cat", "dog"]],
        { correct: 2, total: 4, accuracy_percent: 50 },
      ),
      functionTest(
        "Three of five correct",
        [[1, 0, 0, 1, 1], [1, 0, 1, 1, 0]],
        { correct: 3, total: 5, accuracy_percent: 60 },
      ),
      functionTest("Empty input", [[], []], { correct: 0, total: 0, accuracy_percent: 0 }, true),
      functionTest(
        "Rounded percentage",
        [["yes", "yes", "no"], ["yes", "no", "no"]],
        { correct: 2, total: 3, accuracy_percent: 67 },
        true,
      ),
    ],
    hints: [
      "zip stops at the shorter list, which is safe when the inputs are the same length.",
      "Increment correct only when the values are equal.",
      "Guard the division when total is zero, and use round() for the percentage.",
    ],
    edgeCases: [
      "Empty lists must return zeros instead of dividing by zero.",
      "Accuracy is a whole-number percentage, not a fraction.",
      "Two of three is 67 after rounding.",
    ],
  }),
  quiz: [
    mcq(
      "d16-q1",
      "Training vs inference",
      "ai",
      "What happens during training?",
      [
        "The model answers new user requests",
        "Parameters are adjusted using examples and their labels",
        "The interface renders the response",
        "The database stores the final prediction",
      ],
      1,
      "Training compares model outputs with known labels and adjusts parameters to reduce error. Serving new requests is inference.",
    ),
    mcq(
      "d16-q2",
      "Features and labels",
      "ai",
      "In a model that predicts whether a student will pass, what is the label?",
      ["Hours studied", "The student's name", "Pass or fail", "The model's parameter count"],
      2,
      "The label is the answer being predicted. Hours studied and other inputs are features.",
    ),
    tf(
      "d16-q3",
      "Learning types",
      "ai",
      "Unsupervised learning requires a correct label for every training example.",
      false,
      "Unsupervised learning works without labels and looks for structure such as clusters or compressed representations.",
    ),
    mcq(
      "d16-q4",
      "Overfitting",
      "ai",
      "A model scores 0.99 on training data and 0.60 on test data. What is the best description?",
      ["Underfitting", "Overfitting", "Perfect generalization", "A guaranteed data leak"],
      1,
      "A large gap with high training and low test performance is the classic signature of overfitting.",
    ),
    fillq(
      "d16-q5",
      "Evaluation",
      "ai",
      "Data held back from training and used to measure generalization is called the ____ set.",
      ["test", "test set"],
      "The test set measures performance on unseen examples. It should not influence training decisions.",
    ),
    predictq(
      "d16-q6",
      "Accuracy",
      "ai",
      "What number is printed?",
      'actual = ["a", "b", "a"]\npredicted = ["a", "a", "a"]\ncorrect = sum(1 for x, y in zip(actual, predicted) if x == y)\nprint(correct)',
      "python",
      ["2"],
      "The first and third positions match, so correct is 2. The middle prediction is wrong.",
    ),
    mcq(
      "d16-q7",
      "Evaluation",
      "ai",
      "A fraud dataset has 100 legitimate transactions for every fraudulent one. Why is accuracy a weak headline metric?",
      [
        "Accuracy cannot be calculated for two classes",
        "A model that always predicts legitimate scores about 99% while catching no fraud",
        "Accuracy only works for regression",
        "Fraud data never has labels",
      ],
      1,
      "The common class dominates accuracy. Precision and recall on the rare fraud class reveal whether the model is useful.",
      2,
    ),
    mcq(
      "d16-q8",
      "AI product placement",
      "ai",
      "Which first step best supports a responsible AI product decision?",
      [
        "Choose the most expensive model available",
        "Define the user problem, success metric, and a non-AI baseline",
        "Hide model errors to protect trust",
        "Train on all available data including the test set",
      ],
      1,
      "A clear problem, metric, and baseline show whether AI is needed and whether it improves on a simpler approach.",
    ),
  ],
  summary: [
    "A model is a function with parameters learned from examples; training adjusts them and inference applies them.",
    "Features are inputs and labels are answers; supervised learning needs labeled examples.",
    "Accuracy needs a baseline and an unseen test set to mean anything.",
    "Overfitting produces high training scores and weaker test scores; underfitting produces weak scores on both.",
    "AI belongs inside a product flow with clear metrics, failure states, human review, and monitoring.",
  ],
  cheatsheet: [
    { term: "Model", def: "A function with adjustable parameters that turns input features into a prediction." },
    { term: "Training", def: "The phase that adjusts parameters using examples and labels." },
    { term: "Inference", def: "Using a trained model to produce a prediction for new input." },
    { term: "Feature", def: "A measurable input the model can use." },
    { term: "Label", def: "The correct answer used to train or evaluate a supervised model." },
    { term: "Overfitting", def: "Learning training-specific noise, shown by a large train/test score gap." },
  ],
  glossary: [
    { term: "Machine learning", def: "A set of methods that improve a model's outputs by learning from data rather than only following hand-written rules." },
    { term: "Parameter", def: "An internal number adjusted during training that shapes the model's predictions." },
    { term: "Classification", def: "A supervised task that predicts a category." },
    { term: "Regression", def: "A supervised task that predicts a numeric value." },
    { term: "Baseline", def: "A simple reference rule used to judge whether a model adds value." },
    { term: "Generalization", def: "The ability to perform well on examples the model did not see during training." },
  ],
  resources: [
    {
      title: "Google — Machine Learning Crash Course",
      url: "https://developers.google.com/machine-learning/crash-course",
      note: "Read the framing, training, and generalization modules. Focus on the diagrams and the train/test idea rather than the math.",
    },
    {
      title: "scikit-learn — Getting Started",
      url: "https://scikit-learn.org/stable/getting_started.html",
      note: "Skim the estimator and fit/predict sections. You do not need to install it today; the pattern is the same concept.",
    },
    {
      title: "NIST — AI Risk Management Framework",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      note: "Use the overview to see how teams document accuracy, limitations, and human oversight for AI systems.",
    },
  ],
  optionalChallenge:
    "Create a small confusion matrix by hand for a spam classifier with 20 messages. Calculate precision and recall, then write one paragraph explaining why the team should or should not ship it.",
};
