// server.ts
import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";
import { GoogleGenAI as GoogleGenAI2, Type } from "@google/genai";

// src/quizGenerator.ts
import { GoogleGenAI } from "@google/genai";

// src/types.ts
var SYLLABUS = [
  {
    slug: "python",
    name: "Python Programming",
    startDay: 1,
    endDay: 30,
    icon: "Code2",
    description: "Syntax, variables, loops, lists, dicts, functions, OOP, and exceptions."
  },
  {
    slug: "numpy",
    name: "NumPy Essentials",
    startDay: 31,
    endDay: 45,
    icon: "Grid3X3",
    description: "Vector calculations, multi-dimensional slicing, matrix algebra, and broadcasting."
  },
  {
    slug: "pandas",
    name: "Pandas Data Wrangling",
    startDay: 46,
    endDay: 75,
    icon: "Table2",
    description: "Series, DataFrames, filters, joins, groupings, aggregations, and cleaning."
  },
  {
    slug: "ml",
    name: "Machine Learning (ML)",
    startDay: 76,
    endDay: 105,
    icon: "Brain",
    description: "Regression, classification, random forests, clustering, custom pipelines, and tuning."
  },
  {
    slug: "dl",
    name: "Deep Learning (DL)",
    startDay: 106,
    endDay: 135,
    icon: "Cpu",
    description: "Perceptrons, MLPs, backprop, SGD/Adam optimizers, CNNs, and recurrent networks."
  },
  {
    slug: "nlp",
    name: "Natural Language Processing (NLP)",
    startDay: 136,
    endDay: 165,
    icon: "Languages",
    description: "Tokenization, TF-IDF, embeddings, sentiment analysis, NER, and Hugging Face."
  },
  {
    slug: "genai",
    name: "Generative AI",
    startDay: 166,
    endDay: 195,
    icon: "Sparkles",
    description: "Prompt engineering, LLMs, LangChain agents, Vector databases (ChromaDB), and RAG."
  },
  {
    slug: "eda",
    name: "EDA & Visualization",
    startDay: 196,
    endDay: 200,
    icon: "BarChart3",
    description: "Exploratory Data Analysis, custom plots, Matplotlib figure structures, and Seaborn heatmaps."
  }
];
function getCourseForDay(day) {
  const found = SYLLABUS.find((s) => day >= s.startDay && day <= s.endDay);
  return found || SYLLABUS[0];
}
function getTopicTitleForDay(day) {
  const course = getCourseForDay(day);
  const relativeDay = day - course.startDay + 1;
  const courseCap = course.name;
  if (course.slug === "python") {
    if (relativeDay <= 5) return "Python: Syntax, Variables & Types";
    if (relativeDay <= 10) return "Python: Loops, Control flow & Comp.";
    if (relativeDay <= 15) return "Python: Custom Functions & Scope";
    if (relativeDay <= 20) return "Python: Comprehensive Data Structures";
    if (relativeDay <= 25) return "Python: Exception Handling & Files";
    return "Python: Classes & Object-Oriented Design";
  }
  if (course.slug === "numpy") {
    if (relativeDay <= 5) return "NumPy: Array Creation & Shapes";
    if (relativeDay <= 10) return "NumPy: Slicing, Copying & Vectors";
    return "NumPy: Broadcasting & Matrix Algebra";
  }
  if (course.slug === "pandas") {
    if (relativeDay <= 5) return "Pandas: DataFrames & I/O Methods";
    if (relativeDay <= 10) return "Pandas: Selection, Filters & Slicing";
    if (relativeDay <= 15) return "Pandas: Data Cleaning & fillna";
    if (relativeDay <= 20) return "Pandas: GroupBy & Aggregations";
    if (relativeDay <= 25) return "Pandas: Merge, Joins & Reshape";
    return "Pandas: Pivot Tables & Time Series";
  }
  if (course.slug === "ml") {
    if (relativeDay <= 5) return "ML: Regressions & Scikit-Learn";
    if (relativeDay <= 10) return "ML: Dec Trees & Ensemble Methods";
    if (relativeDay <= 15) return "ML: SVM classifiers & KNN Models";
    if (relativeDay <= 20) return "ML: Clustering (KMeans) & PCA";
    if (relativeDay <= 25) return "ML: Cross-Validation & Tuning";
    return "ML: Feature Pipelines & Transformers";
  }
  if (course.slug === "dl") {
    if (relativeDay <= 5) return "DL: Perceptron & Activation Units";
    if (relativeDay <= 10) return "DL: Deep MLPs & Backpropagation";
    if (relativeDay <= 15) return "DL: Optimizers (Adam) & Weights";
    if (relativeDay <= 20) return "DL: ConvNets (CNN) for Images";
    if (relativeDay <= 25) return "DL: Sequence LSTMs & RNN cells";
    return "DL: Underfit Prevention & Dropout";
  }
  if (course.slug === "nlp") {
    if (relativeDay <= 5) return "NLP: Preprocessing & Lemmatization";
    if (relativeDay <= 10) return "NLP: Bag of Words & Vectorizers";
    if (relativeDay <= 15) return "NLP: Embeddings (Word2Vec, GloVe)";
    if (relativeDay <= 20) return "NLP: Neural Sequence Translators";
    if (relativeDay <= 25) return "NLP: Transformers & BERT pipelines";
    return "NLP: Part of Speech & Sentiment";
  }
  if (course.slug === "genai") {
    if (relativeDay <= 5) return "GenAI: Primers on prompt models";
    if (relativeDay <= 10) return "GenAI: ChromaDB Vector Stores & RAG";
    if (relativeDay <= 15) return "GenAI: LangChain Chains & Agents";
    if (relativeDay <= 20) return "GenAI: Fine-Tuning or LoRA Weights";
    if (relativeDay <= 25) return "GenAI: Gemini API Orchestration";
    return "GenAI: Safe Guardrails & Quality Metrics";
  }
  if (relativeDay <= 2) return "EDA: Distribution & Sizing Methods";
  if (relativeDay <= 4) return "EDA: Matplotlib Figure Structures";
  return "EDA: Advanced Seaborn Heatmap Schemes";
}

// src/curriculumData.ts
var PRESET_DAILY_QUIZZES = {
  1: {
    topicTitle: "Python | Variables & Data Types",
    mcqs: [
      {
        questionText: "What is the output of bool('') in Python?",
        options: ["True", "False", "None", "Error"],
        correctOption: 1,
        explanation: "In Python, empty strings are evaluated as falsy. Therefore, bool('') evaluates to False."
      },
      {
        questionText: "Which method removes and returns the last item of a list?",
        options: ["remove()", "del()", "pop()", "discard()"],
        correctOption: 2,
        explanation: "The pop() method removes and returns the last item from a list (or at the specified index if supplied)."
      },
      {
        questionText: "What does the // operator do in Python?",
        options: ["Division", "Floor division", "Modulo", "Power"],
        correctOption: 1,
        explanation: "The // operator performs floor division, which divides the numbers and rounds down to the nearest integer."
      },
      {
        questionText: "What is the correct way to open a file for writing?",
        options: ["open('f','r')", "open('f','w')", "open('f','a+')", "open('f','x')"],
        correctOption: 1,
        explanation: "Using mode 'w' to open a file gets it ready specifically for writing, clearing existing contents if any."
      },
      {
        questionText: "Which of these is immutable in Python?",
        options: ["list", "dict", "set", "tuple"],
        correctOption: 3,
        explanation: "Tuples are immutable sequence types in Python. Lists, dicts, and sets can be mutated after creation."
      },
      {
        questionText: "What does enumerate() return?",
        options: ["A list", "A dict", "An iterator of (index, value) tuples", "A set"],
        correctOption: 2,
        explanation: "The built-in function enumerate() takes a collection and returns an enumerate object as an iterator of tuples containing (index, item)."
      },
      {
        questionText: "What is the output of [x**2 for x in range(4)]?",
        options: ["[1,4,9,16]", "[0,1,4,9]", "[0,1,2,3]", "[1,2,3,4]"],
        correctOption: 1,
        explanation: "The range(4) contains values 0, 1, 2, 3. Squaring each yields [0, 1, 4, 9]."
      },
      {
        questionText: "Which keyword exits a loop immediately?",
        options: ["exit", "pass", "continue", "break"],
        correctOption: 3,
        explanation: "The break statement terminates the current loop and continues execution at the next outer block statement."
      }
    ],
    coding: [
      {
        questionText: "Write a function factorial(n) using recursion.",
        starterCode: "def factorial(n):\n    pass",
        expectedKeywords: ["def", "if", "<=", "return", "*"],
        solutionDescription: "def factorial(n):\n    if n <= 1: return 1\n    return n * factorial(n-1)"
      },
      {
        questionText: "Write a generator function that yields squares of numbers 1 to n.",
        starterCode: "def squares(n):\n    pass",
        expectedKeywords: ["yield", "for", "range", "**"],
        solutionDescription: "def squares(n):\n    for i in range(1, n+1):\n        yield i**2"
      }
    ]
  },
  2: {
    topicTitle: "Python | Strings & String Methods",
    mcqs: [
      {
        questionText: "What does *args collect in a function?",
        options: ["Keyword args", "Positional args as tuple", "Dict of args", "Default args"],
        correctOption: 1,
        explanation: "*args allows a function to accept any number of positional arguments as a tuple."
      },
      {
        questionText: "What is a Python decorator?",
        options: ["A comment style", "A function that wraps another function", "A class method", "A module"],
        correctOption: 1,
        explanation: "A decorator takes a function, wraps its behavior in another helper, and returns the modified function."
      },
      {
        questionText: "Which built-in sorts a list in-place?",
        options: ["sorted()", "list.sort()", "order()", "arrange()"],
        correctOption: 1,
        explanation: "list.sort() modifies the original list in-place. sorted() returns a new sorted list."
      },
      {
        questionText: "What does zip([1,2],[3,4]) produce?",
        options: ["[(1,2),(3,4)]", "[(1,3),(2,4)]", "[1,2,3,4]", "Error"],
        correctOption: 1,
        explanation: "zip aggregates elements from each iterable in order, pairing 1 with 3, and 2 with 4."
      },
      {
        questionText: "How do you inherit from Animal class in Python?",
        options: ["class Dog extends Animal", "class Dog(Animal):", "class Dog inherits Animal", "def Dog(Animal):"],
        correctOption: 1,
        explanation: "Python specifies inheritance by putting parent classes inside parentheses after the class name."
      },
      {
        questionText: "What is the default return value of a function with no return?",
        options: ["0", "''", "None", "False"],
        correctOption: 2,
        explanation: "If no return expression is executed, Python functions return None by default."
      },
      {
        questionText: "Which module is used for regular expressions?",
        options: ["regex", "re", "regexp", "string"],
        correctOption: 1,
        explanation: "The standard library module 're' provides comprehensive regex search and match tools."
      },
      {
        questionText: "What does dict.get('key','default') do?",
        options: ["Sets a key", "Returns value or default if missing", "Deletes a key", "Raises KeyError"],
        correctOption: 1,
        explanation: "get() returns the key's value if present; otherwise, it fallback-returns the default argument without raising an exception."
      }
    ],
    coding: [
      {
        questionText: "Write a class Rectangle with area() and perimeter() methods.",
        starterCode: "class Rectangle:\n    pass",
        expectedKeywords: ["class", "__init__", "self", "return"],
        solutionDescription: "class Rectangle:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n    def area(self):\n        return self.w * self.h\n    def perimeter(self):\n        return 2 * (self.w + self.h)"
      },
      {
        questionText: "Using try/except, write code that converts input to int and handles ValueError.",
        starterCode: "def safe_int(val):\n    pass",
        expectedKeywords: ["try", "except", "ValueError", "return"],
        solutionDescription: "def safe_int(val):\n    try:\n        return int(val)\n    except ValueError:\n        return None"
      }
    ]
  },
  3: {
    topicTitle: "Python | Lists & Tuples",
    mcqs: [
      {
        questionText: "Which is the correct lambda to square a number?",
        options: ["lambda x: x*x", "def sq(x): x*x", "x => x*x", "lambda(x) x**2"],
        correctOption: 0,
        explanation: "The syntax 'lambda x: x*x' creates an anonymous online function squaring input."
      },
      {
        questionText: "What does 'with open(file) as f:' ensure?",
        options: ["File is created", "File is auto-closed after block", "File is read only", "File is deleted"],
        correctOption: 1,
        explanation: "The with statement uses python context managers to guarantee file close streams clean up after local block endings."
      },
      {
        questionText: "What does set([1,1,2,3,3]) return?",
        options: ["{1,1,2,3,3}", "{1,2,3}", "[1,2,3]", "Error"],
        correctOption: 1,
        explanation: "Sets represent unique elements, stripping out the duplicate 1 and 3 integers."
      },
      {
        questionText: "Which method joins a list of strings into a single string?",
        options: ["list.join()", "str.join(list)", "''.join(list)", "join(list)"],
        correctOption: 2,
        explanation: "Using an empty delimiter ''.join(list) concatenates all list string parts synchronously."
      },
      {
        questionText: "What is the output of bool('') in Python?",
        options: ["True", "False", "None", "Error"],
        correctOption: 1,
        explanation: "Empty strings are evaluated as falsy. So, bool('') yields False."
      },
      {
        questionText: "Which method removes and returns the last item of a list?",
        options: ["remove()", "del()", "pop()", "discard()"],
        correctOption: 2,
        explanation: "pop() operates in-place, removing and returning the element at the requested or last index."
      },
      {
        questionText: "What does the // operator do in Python?",
        options: ["Division", "Floor division", "Modulo", "Power"],
        correctOption: 1,
        explanation: "Floor division rounds down to the nearest integer below."
      },
      {
        questionText: "What is the correct way to open a file for writing?",
        options: ["open('f','r')", "open('f','w')", "open('f','a+')", "open('f','x')"],
        correctOption: 1,
        explanation: "'w' is the write flag context for standard open file operations."
      }
    ],
    coding: [
      {
        questionText: "Write a decorator 'timer' that prints execution time of any function.",
        starterCode: "import time\n\ndef timer(func):\n    pass",
        expectedKeywords: ["def", "time", "wrapper", "return"],
        solutionDescription: "def timer(func):\n    def wrapper(*a,**k):\n        s=time.time(); r=func(*a,**k)\n        print(f'{func.__name__}: {time.time()-s:.4f}s')\n        return r\n    return wrapper"
      },
      {
        questionText: "Write a function factorial(n) using recursion.",
        starterCode: "def factorial(n):\n    pass",
        expectedKeywords: ["factorial", "return", "if"],
        solutionDescription: "def factorial(n):\n    if n <= 1: return 1\n    return n * factorial(n-1)"
      }
    ]
  }
};

// src/quizGenerator.ts
var aiClient = null;
function getAi() {
  if (aiClient) return aiClient;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
    try {
      aiClient = new GoogleGenAI({ apiKey });
      return aiClient;
    } catch (e) {
      console.error("Failed to initialize GoogleGenAI client:", e);
    }
  }
  return null;
}
var SUBJECT_FALLBACKS = {
  python: {
    mcqs: [
      {
        questionText: "What is the output of the code: print(type([1, 2] * 2)) in Python?",
        options: [
          "<class 'list'>",
          "<class 'tuple'>",
          "<class 'int'>",
          "TypeError: unsupported operand"
        ],
        correctOption: 0,
        explanation: "Multiplying a list by an integer duplicates the elements in a nested or flat list, but the resulting object type remains a list."
      },
      {
        questionText: "Which keyword is used to handle exceptions caught during run-time execution in Python?",
        options: ["catch", "try", "except", "throws"],
        correctOption: 2,
        explanation: "Python uses 'except' block to catch and handle exceptions, unlike Java/JS which use 'catch'."
      },
      {
        questionText: "What is the difference between list.append(x) and list.extend(x) in Python?",
        options: [
          "append adds x as a single element, extend adds elements of collection x individually",
          "extend adds x as a single element, append adds elements of x individually",
          "There is no difference, both are aliases",
          "append works in-place, extend returns a new list"
        ],
        correctOption: 0,
        explanation: "append() adds its argument as a single element to the end of a list. extend() iterates over its argument adding each element to the list."
      },
      {
        questionText: "Which of the following creates a dictionary with keys 'a' and 'b' initialized to 0?",
        options: [
          "dict.fromkeys(['a', 'b'], 0)",
          "{'a', 'b'}.fromkeys(0)",
          "dict({'a': 0, 'b'})",
          "dict.zip(['a', 'b'], [0])"
        ],
        correctOption: 0,
        explanation: "The classmethod dict.fromkeys(iterable, value) returns a new dictionary with keys from iterable and values set to value."
      },
      {
        questionText: "What does the '__init__' method represent in Python classes?",
        options: [
          "A destroyer function",
          "A static initializer",
          "The class constructor method called upon object creation",
          "An inheritance declaration tag"
        ],
        correctOption: 2,
        explanation: "The __init__ method is the constructor for a class. It is automatically called when a new instance is created."
      },
      {
        questionText: "How do you check if a key 'score' exists in a dictionary variables 'student_data'?",
        options: [
          "student_data.has_key('score')",
          "'score' in student_data",
          "student_data.contains('score')",
          "student_data.find('score')"
        ],
        correctOption: 1,
        explanation: "The modern Pythonic way to test dictionary key presence is the 'in' operator, e.g. 'key' in dict."
      },
      {
        questionText: "What is the output of the statement: len({1, 1, 2, 3, 3})?",
        options: ["5", "3", "2", "4"],
        correctOption: 1,
        explanation: "{1, 1, 2, 3, 3} creates a Set. Since Sets contain only unique elements, it results in {1, 2, 3}, which has a size/length of 3."
      },
      {
        questionText: "What type of scope resolution does Python follow?",
        options: [
          "Dynamic scope binding",
          "LEGB (Local, Enclosing, Global, Built-in)",
          "Global-first lookup",
          "Strict lexical block scope"
        ],
        correctOption: 1,
        explanation: "Python resolves variable lookups using the LEGB rule: Local, Enclosing function locals, Global (module-level), and Built-in names."
      }
    ],
    coding: [
      {
        questionText: "Write a function 'find_primes(n)' that takes an integer n and returns a list of prime numbers up to n.",
        starterCode: "def find_primes(n):\n    # Write your Python code below\n    primes = []\n    return primes",
        expectedKeywords: ["def", "range", "append", "return"],
        solutionDescription: "Iterate from 2 up to n. For each number, check if it has any divisor between 2 and its square root. If none exist, append it to the primes array."
      },
      {
        questionText: "Write a function 'word_frequencies(sentence)' that takes a sentence string and returns a dictionary counting occurrences of each unique word (case-insensitive).",
        starterCode: "def word_frequencies(sentence):\n    # Write your Python code below\n    freq = {}\n    return freq",
        expectedKeywords: ["def", "split", "lower", "return"],
        solutionDescription: "Split the sentence using lower() to get all words in lowercase, and then iterate to build or update a dictionary counter."
      }
    ]
  },
  numpy: {
    mcqs: [
      {
        questionText: "Which of the following is the standard way to import the NumPy library?",
        options: [
          "import numpy as np",
          "import num_py as np",
          "from numpy import *",
          "import np from numpy"
        ],
        correctOption: 0,
        explanation: "import numpy as np is the standard canonical convention followed in data science."
      },
      {
        questionText: "How do you create an array filled with zeros of shape (3, 4) in NumPy?",
        options: [
          "np.zeros(3, 4)",
          "np.zeros((3, 4))",
          "np.make_array(3, 4, fill=0)",
          "np.empty_zeros(3, 4)"
        ],
        correctOption: 1,
        explanation: "The shape parameter to np.zeros() must be given as an integer or tuple of integers, i.e., (3, 4)."
      },
      {
        questionText: "What is broadcasting in NumPy?",
        options: [
          "Transmitting arrays across network buffers",
          "NumPy's ability to perform arithmetic operations on arrays of different matching shapes",
          "Reshaping arrays by flattening them",
          "Printing multi-dimensional matrices to standard output"
        ],
        correctOption: 1,
        explanation: "Broadcasting is how NumPy treats arrays with different shapes during arithmetic operations, stretching the smaller array to match the larger."
      },
      {
        questionText: "How do you calculate the dot product of two NumPy arrays 'A' and 'B'?",
        options: ["A * B", "np.dot(A, B) or A @ B", "A.dot_product(B)", "np.multiply_dot(A, B)"],
        correctOption: 1,
        explanation: "A * B does element-wise multiplication. For matrix dot products, use np.dot(A, B), A.dot(B), or the modern py @ operator."
      },
      {
        questionText: "Which attribute tells you the number of dimensions of a NumPy array?",
        options: ["arr.ndim", "arr.shape", "arr.size", "arr.dim_count"],
        correctOption: 0,
        explanation: "arr.ndim stores the number of dimensions (axes) of an array as an integer."
      },
      {
        questionText: "What happens when you slice a NumPy array (e.g., sub = arr[0:2]) and modify an element in 'sub'?",
        options: [
          "Only 'sub' is changed, NumPy makes copy by default",
          "The original 'arr' is also updated because slices are views of the same memory allocation",
          "It raises a ReadOnlyMemoryException",
          "It creates an independent list copy"
        ],
        correctOption: 1,
        explanation: "To keep memory overhead low, NumPy slices return a 'view' of the parent array rather than a copy. Modifications alter the original."
      },
      {
        questionText: "How do you reshape an array of 12 elements into a matrix of 3 rows and 4 columns?",
        options: ["arr.reshape(3, 4)", "arr.set_shape(3, 4)", "np.change_shape(arr, (3, 4))", "arr.resize_matrix(4, 3)"],
        correctOption: 0,
        explanation: "arr.reshape(3, 4) or arr.reshape((3, 4)) changes the dimensions of the array without copying data."
      },
      {
        questionText: "What is the NumPy method to get the index of the maximum value inside a 1D array?",
        options: ["arr.imax()", "np.argmax(arr)", "arr.max_index()", "np.max_idx(arr)"],
        correctOption: 1,
        explanation: "argmax returns the index of the maximum value along a specified axis. For a 1D array, np.argmax(arr) works."
      }
    ],
    coding: [
      {
        questionText: "Write a NumPy function 'normalize_array(arr)' that takes a 1D numpy array, subtracts its mean, and divides by its standard deviation.",
        starterCode: "import numpy as np\n\ndef normalize_array(arr):\n    # Write your NumPy code below\n    return arr",
        expectedKeywords: ["mean", "std", "np"],
        solutionDescription: "Compute mean using arr.mean() or np.mean(arr), compute standard deviation using arr.std(), and then return (arr - mean) / std."
      },
      {
        questionText: "Write a function 'filter_matrix(matrix, threshold)' that returns all elements in a 2D matrix that are strictly greater than 'threshold' as a 1D array.",
        starterCode: "import numpy as np\n\ndef filter_matrix(matrix, threshold):\n    # Write your NumPy code below\n    return matrix",
        expectedKeywords: ["matrix", "threshold", "np"],
        solutionDescription: "Create a boolean mask by doing matrix > threshold, and then index the matrix with the mask: matrix[matrix > threshold]."
      }
    ]
  },
  pandas: {
    mcqs: [
      {
        questionText: "Which method is used to preview the first 5 rows of a Pandas DataFrame?",
        options: ["df.first(5)", "df.top()", "df.head()", "df.show_rows(5)"],
        correctOption: 2,
        explanation: "df.head() displays the first 5 rows of a DataFrame by default."
      },
      {
        questionText: "What is the difference between df.loc and df.iloc in Pandas?",
        options: [
          "loc is label-based selection, whereas iloc is integer-index based selection",
          "iloc is label-based selection, whereas loc is integer-index based selection",
          "loc selects columns only, iloc selects rows only",
          "loc does not support slicing, iloc supports slicing"
        ],
        correctOption: 0,
        explanation: "loc searches by row/column index labels, whereas iloc extracts values by their raw integer order (0-indexed offset)."
      },
      {
        questionText: "How do you drop columns 'Age' and 'Salary' from a DataFrame 'df' in-place?",
        options: [
          "df.drop(['Age', 'Salary'], axis=1, inplace=True)",
          "df.remove_cols(['Age', 'Salary'])",
          "df.drop_columns(['Age', 'Salary'])",
          "df.delete_axis(['Age', 'Salary'], inplace=True)"
        ],
        correctOption: 0,
        explanation: "df.drop() with axis=1 (or columns=['Age', 'Salary']) and inplace=True deletes columns directly within the variable memory."
      },
      {
        questionText: "Which method is used to count non-null values for each column in a DataFrame?",
        options: ["df.count()", "df.isnull_count()", "df.info_non_null()", "df.size_clean()"],
        correctOption: 0,
        explanation: "df.count() returns the number of non-NA/null observations for each column/row."
      },
      {
        questionText: "How would you fill all NaN values in a column 'Score' with the median of that column?",
        options: [
          "df['Score'].fillna(df['Score'].median(), inplace=True)",
          "df['Score'].fill_nan(df['Score'].median())",
          "df.replace_nulls('Score', fill='median')",
          "np.fillna(df['Score'], strategy='median')"
        ],
        correctOption: 0,
        explanation: "The standard pandas way is using series.fillna(value, inplace=True) with the column's computed median()."
      },
      {
        questionText: "What does df.groupby('City')['Revenue'].mean() do in Pandas?",
        options: [
          "Groups data by City and returns the average Revenue for each unique city",
          "Groups data by Revenue and calculates the average city count",
          "Filters out rows matching the keyword City or Revenue",
          "Sorts the city DataFrame by overall Revenue"
        ],
        correctOption: 0,
        explanation: "It groups rows matching the unique values of 'City', isolates the 'Revenue' column, and then calculates the mean for each group."
      },
      {
        questionText: "How do you export/save a Pandas DataFrame into a CSV file without exporting the row indexes?",
        options: [
          "df.to_csv('out.csv', index=False)",
          "df.export_csv('out.csv', no_index=True)",
          "df.write_csv('out.csv', include_idx=False)",
          "df.save_to_file('out.csv', index=None)"
        ],
        correctOption: 0,
        explanation: "Passing index=False to df.to_csv() prevents pandas from printing the index counter as the first column of the CSV sheet."
      },
      {
        questionText: "Which Pandas function is used to concatenate multiple DataFrames along rows or columns?",
        options: ["pd.concat()", "pd.merge()", "df.append_all()", "pd.join_frames()"],
        correctOption: 0,
        explanation: "pd.concat([df1, df2], axis=0/1) binds multiple DataFrames along rows (axis=0) or columns (axis=1)."
      }
    ],
    coding: [
      {
        questionText: "Write a Pandas function 'filter_active_adults(df)' that accepts a DataFrame with columns 'Age' and 'Status', and filters it returning rows where 'Age' is 18 or above AND 'Status' is equal to 'Active'.",
        starterCode: "import pandas as pd\n\ndef filter_active_adults(df):\n    # Write your Pandas code below\n    return df",
        expectedKeywords: ["df", "Age", "Status", "Active"],
        solutionDescription: "Apply boolean indexing: df[(df['Age'] >= 18) & (df['Status'] == 'Active')]. Parentheses are required around each separate conditional branch in Pandas."
      },
      {
        questionText: "Write a function 'compute_average_salary(df)' that groups a DataFrame with columns 'Department' and 'Salary' by 'Department', computes the average 'Salary', and returns the resulting Series.",
        starterCode: "import pandas as pd\n\ndef compute_average_salary(df):\n    # Write your Pandas code below\n    return None",
        expectedKeywords: ["groupby", "Department", "Salary", "mean"],
        solutionDescription: "Group the dataset of employees by 'Department', select 'Salary', and call .mean(): df.groupby('Department')['Salary'].mean()"
      }
    ]
  },
  ml: {
    mcqs: [
      {
        questionText: "Which package provides standard ready-to-use supervised learning models in python?",
        options: ["scikit-learn", "tensorflow", "pytorch", "statsmodels"],
        correctOption: 0,
        explanation: "scikit-learn is the standard library for traditional ML in python."
      },
      {
        questionText: "What represents the 'target variable' inside supervised learning equations?",
        options: ["X", "y", "weights", "intercept"],
        correctOption: 1,
        explanation: "y commonly denotes vectors of correct targets, while matrix X denotes the features."
      },
      {
        questionText: "What is the primary indicator of overfitting in machine learning?",
        options: ["High training error, low test error", "High training error, high test error", "Low training error, high test error", "Zero training time"],
        correctOption: 2,
        explanation: "Overfitting occurs when a model fits noisy features of the training set well (low training error), but cannot generalize to test datasets (high test error)."
      },
      {
        questionText: "What is the purpose of Cross Validation in model selection?",
        options: [
          "To test models on other servers",
          "To secure model binaries",
          "To evaluate model generalizability by training and testing on multiple partitions of the dataset",
          "To shuffle features horizontally"
        ],
        correctOption: 2,
        explanation: "Cross-validation divides the dataset into multiple k-folds to train/validate the model repeatedly, avoiding variance bias."
      },
      {
        questionText: "In a classification task, what is the 'confusion matrix' used for?",
        options: [
          "To encrypt predictions",
          "To see counts of True Positives, True Negatives, False Positives, and False Negatives",
          "To calculate matrix gradients",
          "To clean string inputs"
        ],
        correctOption: 1,
        explanation: "A confusion matrix shows classification performance metrics: true/false positives and negatives."
      },
      {
        questionText: "What is K-means clustering strictly used for?",
        options: [
          "Supervised classification of labels",
          "Unsupervised clustering of similar unlabeled observations",
          "Predicting continuous numerical trends",
          "Preprocessing image pixels"
        ],
        correctOption: 1,
        explanation: "K-Means is an unsupervised learning model that groups data into K distinct clusters based on Euclidean distances without target annotations."
      },
      {
        questionText: "What does the 'Coefficient of Determination' (R-squared) represent in Regressions?",
        options: [
          "The accuracy score of classifiers",
          "The proportion of variance in the dependent target variable that is predictable from the independent variables",
          "The slope angle of the regress line",
          "The number of variables in regularizations"
        ],
        correctOption: 1,
        explanation: "R\xB2 measures regression goodness of fit, denoting the percentage of variance predictable by variables (up to 1.0)."
      },
      {
        questionText: "Which technique is commonly used to prevent overfitting in models by penalizing high weights coefficients?",
        options: ["Regularization (L1 Lasso / L2 Ridge)", "Boosting", "Random Oversampling", "StandardNormalization"],
        correctOption: 0,
        explanation: "L1 (Lasso) and L2 (Ridge) add penalty penalties to structural loss functions to prevent coefficients from growing too large."
      }
    ],
    coding: [
      {
        questionText: "Write a scikit-learn training snippet 'train_logistic_regression(X_train, y_train)' that initializes a LogisticRegression model, fits it with training data, and returns the fitted model object.",
        starterCode: "from sklearn.linear_model import LogisticRegression\n\ndef train_logistic_regression(X_train, y_train):\n    # Write your code below\n    model = None\n    return model",
        expectedKeywords: ["LogisticRegression", "fit", "return"],
        solutionDescription: "Instantiate: lr = LogisticRegression(). Fit: lr.fit(X_train, y_train). Finally, return lr."
      },
      {
        questionText: "Write a function 'split_and_scale(X, y)' that splits features and targets into train/test sets (80% train, 20% test, random_state=42), fits a StandardScaler on X_train, scales X_train and X_test, and returns (X_train_scaled, X_test_scaled, y_train, y_test).",
        starterCode: "from sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n\ndef split_and_scale(X, y):\n    # Write your code below\n    return None",
        expectedKeywords: ["train_test_split", "StandardScaler", "fit_transform", "transform"],
        solutionDescription: "Use train_test_split to divide X and y. Then create StandardScaler(), call fit_transform on train data, and transform on test data."
      }
    ]
  },
  dl: {
    mcqs: [
      {
        questionText: "What is an activation function used for in Neural Networks?",
        options: [
          "Encrypting weight vectors",
          "To introduce non-linearities, enabling the model to learn complex high-dimensional mappings",
          "Accelerating CPU threads",
          "Normalizing target standard deviations"
        ],
        correctOption: 1,
        explanation: "Without non-linear activation functions (like ReLU, Sigmoid), stacking layers would just approximate simple linear combinations."
      },
      {
        questionText: "Which optimizer utilizes adaptive learning rates for each parameter?",
        options: ["Vanilla SGD", "Adam", "StepDecay", "MomentumOnly"],
        correctOption: 1,
        explanation: "Adam (Adaptive Moment Estimation) computes adaptive learning rates for each weight parameter based on first and second moments of gradients."
      },
      {
        questionText: "In deep learning, what is a CNN (Convolutional Neural Network) primarily optimized for?",
        options: ["Tabular spreadsheets", "Grid-like topology structures (images/pixels)", "Audio streams exclusively", "Text corpus translations"],
        correctOption: 1,
        explanation: "CNNs use modular convolutional filters targeting local receptive fields, making them optimal for processing 2D image matrices."
      },
      {
        questionText: "What is backpropagation in training artificial neural networks?",
        options: [
          "Feeding target inputs backward on disk",
          "An algorithm that calculates helper gradients of loss functions with respect to network weights via chain rule",
          "Shrinking layers when accuracy decreases",
          "A server restart procedure"
        ],
        correctOption: 1,
        explanation: "Backprop uses the chain rule of calculus to compute loss gradients with respect to each weight, working backward from output layers."
      },
      {
        questionText: "What does the term 'vanishing gradient' refer to?",
        options: [
          "A database error",
          "Gradients shrinking exponentially toward zero in initial layers during backprop, locking weights from updating",
          "Optimizers converging instantly",
          "Data files disappearing on training hosts"
        ],
        correctOption: 1,
        explanation: "During deep propagation back through highly saturated functions (e.g. sigmoid), derivatives multiply down to nearly 0, locking base layer updates."
      },
      {
        questionText: "Which function is optimally used as the output activator for multi-class classification?",
        options: ["ReLU", "Sigmoid", "Softmax", "Tanh"],
        correctOption: 2,
        explanation: "Softmax outputs a normalized probability distribution representing class predictions that sum exactly to 1.0."
      },
      {
        questionText: "What does 'Dropout' do during neural network training iterations?",
        options: [
          "Deletes columns in database",
          "Randomly turns off a fraction of neuron units to prevent excessive co-dependencies and overfitting",
          "Stops training execution early",
          "Clears memory parameters"
        ],
        correctOption: 1,
        explanation: "Dropout is a regularization tool where nodes are dropped with probability p on updates, forcing the network to learn robust, decentralized patterns."
      },
      {
        questionText: "What is the key structural benefit of an LSTM (Long Short-Term Memory) cell over standard RNNs?",
        options: [
          "Faster graphics rendering",
          "The inclusion of gated memory channels (cell state) that allow capturing long-term dependencies without vanishing values",
          "It does not require weight variables",
          "It runs completely in linear time complexity"
        ],
        correctOption: 1,
        explanation: "LSTMs use gates (input, forget, output) to protect and maintain a linear cell state channel, avoiding gradient dissipation over long text sequences."
      }
    ],
    coding: [
      {
        questionText: "Write a TensorFlow/Keras snippet 'create_simple_mlp()' that returns a Sequential model with a Flatten input layer, a Dense layer of 64 neurons with 'relu' activation, and an output Dense layer of 10 neurons with 'softmax' activation.",
        starterCode: "import tensorflow as tf\n\ndef create_simple_mlp():\n    model = tf.keras.models.Sequential([\n        # Add layers here\n    ])\n    return model",
        expectedKeywords: ["Sequential", "Flatten", "Dense", "relu", "softmax"],
        solutionDescription: "Construct: tf.keras.models.Sequential([tf.keras.layers.Flatten(), tf.keras.layers.Dense(64, activation='relu'), tf.keras.layers.Dense(10, activation='softmax')])"
      },
      {
        questionText: "Write a PyTorch initialization snippet 'get_adam_optimizer(model_params, lr=0.001)' that returns an Adam optimizer initialized with parameter targets and target learning rate.",
        starterCode: "import torch\nimport torch.nn as nn\n\ndef get_adam_optimizer(model_params, lr=0.001):\n    # Write code below\n    optimizer = None\n    return optimizer",
        expectedKeywords: ["optim", "Adam", "lr", "return"],
        solutionDescription: "Import torch.optim and initialize: torch.optim.Adam(model_params, lr=lr) then return."
      }
    ]
  },
  nlp: {
    mcqs: [
      {
        questionText: "What does TF-IDF represent in textual vector extraction?",
        options: [
          "Term Frequency - Inverse Document Frequency",
          "Total Formatting - Input Data Feed",
          "Token Filter - Index Directory Finder",
          "Text Formatting - Information Density Filter"
        ],
        correctOption: 0,
        explanation: "TF-IDF scores a term's relevance based on local occurrence (TF) penalized by global dataset commonality (IDF)."
      },
      {
        questionText: "Which tokenization step reduces words like 'running' and 'runs' to their root word 'run' using grammatical checks?",
        options: ["Stop-word filtering", "Stemming", "Lemmatization", "Chunking"],
        correctOption: 2,
        explanation: "Lemmatization uses morphological and vocabulary analysis to return true dictionary bases (lemmata), while stemming crudely cuts suffixes."
      },
      {
        questionText: "What is a 'stop word' in NLP?",
        options: [
          "A broken syntax character",
          "Frequently occurring words like 'the', 'is', 'and' that can be filtered to emphasize content words",
          "A command that stops execution loops",
          "A token signifying sentence boundaries"
        ],
        correctOption: 1,
        explanation: "Stop words are high-frequency connector words carrying minimal unique topical information, which are often filtered."
      },
      {
        questionText: "What is Word2Vec in natural language processing?",
        options: [
          "An algorithm for counting occurrences of variables",
          "A shallow neural network architecture model that learns dense vector representations of tokens preserving semantic similarities",
          "A document compression package",
          "A text storage matrix mapping keys"
        ],
        correctOption: 1,
        explanation: "Word2Vec generates high-quality distributed vector word embeddings where similar words reside near each other in multi-dimensional space."
      },
      {
        questionText: "In modern sequence modeling, what design component solved the bottleneck of encoding long sequences with fixed-size matrices?",
        options: ["GRU units", "Convolution filters", "Attention Mechanisms", "Recurrent cell stacks"],
        correctOption: 2,
        explanation: "Attention mechanisms allow model representations to reference all input tokens in parallel rather than routing sequence histories through restricted vectors."
      },
      {
        questionText: "Which transformer-based model was open-sourced by Google and revolutionized bi-directional context understanding?",
        options: ["GPT-2", "BERT", "ResNet", "TF-IDF"],
        correctOption: 1,
        explanation: "BERT (Bidirectional Encoder Representations from Transformers) learns context representations from both directions of a text sequence simultaneously."
      },
      {
        questionText: "What is the process of identifying proper noun entities like 'Google' (Organization) or 'London' (Location) in sentences?",
        options: ["Part-of-Speech tagging", "Sentiment lexicon analysis", "Named Entity Recognition (NER)", "Co-reference resolution"],
        correctOption: 2,
        explanation: "NER extracts semantic instances like persons, dates, locations, and organizations into typed categories."
      },
      {
        questionText: "Which standard NLP library is built for industrial-strength production processing in Python?",
        options: ["NLTK", "SpaCy", "re", "scikit-learn"],
        correctOption: 1,
        explanation: "While NLTK is excellent for education and academic study, SpaCy is optimized and compiled for real-time production throughput."
      }
    ],
    coding: [
      {
        questionText: "Write a function 'tokenize_and_clean(text)' using pure Python that converts a string to lowercase, filters out characters that are not alphabetic or whitespace, and returns a list of individual word tokens.",
        starterCode: "def tokenize_and_clean(text):\n    # Write Python code below\n    tokens = []\n    return tokens",
        expectedKeywords: ["lower", "isalpha", "split"],
        solutionDescription: "Call text.lower(). Iteratively verify character statuses or use a regex to retain spaces and letters, splitting the clean result into substrings."
      },
      {
        questionText: "Write an NLP feature block using scikit-learn 'extract_tfidf(corpus)' that fits a TfidfVectorizer on a list of texts 'corpus' and returns the dense representation matrix of tfidf features.",
        starterCode: "from sklearn.feature_extraction.text import TfidfVectorizer\n\ndef extract_tfidf(corpus):\n    # Write code below\n    return None",
        expectedKeywords: ["TfidfVectorizer", "fit_transform", "return"],
        solutionDescription: "Instantiate vectorizer = TfidfVectorizer(), invoke fit_transform(corpus), and return the resulting matrix."
      }
    ]
  },
  genai: {
    mcqs: [
      {
        questionText: "What is the primary objective of PEFT (Parameter-Efficient Fine-Tuning) techniques like LoRA?",
        options: [
          "To speed up database uploads",
          "To fine-tune LLMs by updating only a fraction of parameters, reducing memory costs from gigabytes to megabytes",
          "To encrypt prompt histories on servers",
          "To translate code to english"
        ],
        correctOption: 1,
        explanation: "LoRA (Low-Rank Adaptation) freezes model weights and adds small trainable rank decomposition matrices, greatly reducing hardware fine-tune requirements."
      },
      {
        questionText: "What is RAG (Retrieval-Augmented Generation) in Generative AI?",
        options: [
          "A tool for scanning image classifications",
          "Retrieving context from external documents or a database and embedding it in the prompt to ground model outputs in factual data",
          "An audio synthesizer package",
          "A prompt backup server framework"
        ],
        correctOption: 1,
        explanation: "RAG searches domain knowledge vectors first, attaching matching reference records to the API payload so the LLM outputs anchored facts."
      },
      {
        questionText: "In vector search engines, why do we store text documents as token vector embeddings?",
        options: [
          "To compress raw texts on disk",
          "To execute lexical matching indices",
          "To compute rapid semantic similarities (e.g., Cosine similarity) representing concepts, not just literal strings",
          "To format characters as HTML"
        ],
        correctOption: 2,
        explanation: "Embeddings place semantic meaning in vector dimensions: cosine similarity isolates conceptual overlaps across different phrases."
      },
      {
        questionText: "What constitutes the core role of LangChain in model deployments?",
        options: [
          "To host model weights on decentralized blockchains",
          "A framework designed to compose LLM calls, chain prompts, vector stores, memory trackers, and file loaders together seamlessly",
          "To format JSON output variables",
          "To speed up pytorch CUDA kernels"
        ],
        correctOption: 1,
        explanation: "LangChain is a widely-used design framework providing utility abstractions to assemble custom modular compound components around LLMs."
      },
      {
        questionText: "What are 'system instructions' (or system prompts) used for in LLMs?",
        options: [
          "Restarting container servers",
          "Setting the baseline behavior, framing constraints, persona, and rules of engagement before user dialog begins",
          "Formatting diagnostic logs",
          "Generating HTML style code templates"
        ],
        correctOption: 1,
        explanation: "System instructions govern structural boundaries, output restrictions, and behavioral tone throughout model dialog sessions."
      },
      {
        questionText: "How does 'Few-Shot Prompting' help a model deliver better responses?",
        options: [
          "It restricts prompt sizing limits",
          "It provides the model explicit input-output demonstration examples within the prompt context before requesting the target answer",
          "It requests answers multiple times",
          "It uses faster deep-learning libraries"
        ],
        correctOption: 1,
        explanation: "Demonstration pairs frame expectation scopes, teaching models structural output patterns instantaneously without retraining parameters."
      },
      {
        questionText: "Which vectors database is standard, fully open-source, and commonly run in-memory for prototyping LangChain RAG architectures?",
        options: ["PostgresSQL", "ChromaDB", "MongoDB", "RedisCache"],
        correctOption: 1,
        explanation: "ChromaDB is a highly popular, lightweight vector store designed for easy local development embedding registries."
      },
      {
        questionText: "What represents a fundamental risk when models produce coherent but completely fabricated claims in response to queries?",
        options: ["Stochastic decay", "Hallucination", "Overfitting iterations", "API key expiration"],
        correctOption: 1,
        explanation: "Hallucination occurs when an LLM writes fluent, factual-sounding statements that are incorrect relative to reality, due to next-token predictions."
      }
    ],
    coding: [
      {
        questionText: "Write a Gemini SDK completion snippet 'create_chat_completion(client, system_instruction, query)' that instantiates content generation using 'gemini-2.5-flash', applying the instruction and user query.",
        starterCode: "from google import genai\n\ndef create_chat_completion(client, system_instruction, query):\n    # Write Python code below\n    response = None\n    return response",
        expectedKeywords: ["models", "generate_content", "gemini-2.5-flash"],
        solutionDescription: "Call client.models.generate_content(model='gemini-2.5-flash', contents=query, config={'system_instruction': system_instruction})"
      },
      {
        questionText: "Write a Python prompt formatting statement 'create_rag_prompt(docs, question)' that accepts a list of text strings 'docs' and a 'question' string, joins search documents with double newlines, and returns a formatted string containing both context and question.",
        starterCode: "def create_rag_prompt(docs, question):\n    # Write your python string formatter here\n    return ''",
        expectedKeywords: ["join", "docs", "question"],
        solutionDescription: "Join docs using join: combined_docs = '\\n\\n'.join(docs). Then use an f-string to combine context and query."
      }
    ]
  },
  eda: {
    mcqs: [
      {
        questionText: "Which command generates descriptive summary statistics on numerical DataFrame columns?",
        options: ["df.summary()", "df.describe()", "df.stats()", "df.info_numerical()"],
        correctOption: 1,
        explanation: "df.describe() computes count, mean, std, min, quartiles, and maximum values of your columns."
      },
      {
        questionText: "What plotting library serves as the underlying backbone for Seaborn?",
        options: ["ggplot2", "Matplotlib", "Plotly", "D3.js"],
        correctOption: 1,
        explanation: "Seaborn compiles high-level plots down to native Matplotlib axes objects."
      },
      {
        questionText: "In Matplotlib, what does plt.subplots(2, 3) create?",
        options: [
          "A single plot containing 6 lines",
          "A grid array layout of 2 rows and 3 columns of subplots",
          "2 independent figure files on disk",
          "A 3D coordinate system"
        ],
        correctOption: 1,
        explanation: "It instantiates a figure grid of 2 rows and 3 coordinate axis instances, returning (fig, axes)."
      },
      {
        questionText: "Which Seaborn visualization excels at displaying pairwise relationships across multiple continuous features?",
        options: ["sns.heatmap()", "sns.pairplot()", "sns.catplot()", "sns.join_scatter()"],
        correctOption: 1,
        explanation: "sns.pairplot() generates diagonal distribution charts paired against off-diagonal bivariate scatter charts for fast correlation tracking."
      },
      {
        questionText: "How do you render a correlation matrix heatmap in Seaborn with numerical values explicitly written in cells?",
        options: [
          "sns.heatmap(df.corr(), annot=True)",
          "sns.heatmap(df.corr(), write_nums=True)",
          "sns.plot_corr(df, annotation=True)",
          "sns.correlation_grid(df.corr(), cells='values')"
        ],
        correctOption: 0,
        explanation: "annot=True (annotate) instructs seaborn to embed cell averages or coefficients as text over each gradient rectangle."
      },
      {
        questionText: "What type of distribution feature is optimally analyzed using a Box Plot (sns.boxplot)?",
        options: ["Frequency of categories only", "Outliers, medians, dispersion, and quartile metrics", "3D linear regression correlations", "Time-series seasonal cycles"],
        correctOption: 1,
        explanation: "Box plots provide concise vertical summaries highlighting median lines, Q1/Q3 boundaries, whiskers extensions, and outlier points outside boundaries."
      },
      {
        questionText: "How can you modify the standard background themes in Seaborn to use elegant gridlines?",
        options: ["sns.set_theme(style='whitegrid')", "sns.enable_grids()", "sns.use_style('grid_lines')", "sns.change_layout('standard')"],
        correctOption: 0,
        explanation: "sns.set_theme(style='whitegrid') configures modern light colors and gray horizontal grid intervals."
      },
      {
        questionText: "Which command saves active Matplotlib figures into directory asset structures on compile runs?",
        options: ["plt.save_figure('plot.png')", "plt.savefig('plot.png')", "fig.export_to('plot.png')", "plt.write_image('plot.png')"],
        correctOption: 1,
        explanation: "plt.savefig('filename.ext') saves the rendering buffer onto storage paths at custom DPI settings."
      }
    ],
    coding: [
      {
        questionText: "Write an EDA snippet using matplotlib 'plot_histogram(df, column_name)' that creates a figure with size 8x5, plots a histogram of the specified column with 20 bins, sets the title as 'Distribution', and returns the active plt module.",
        starterCode: "import matplotlib.pyplot as plt\n\ndef plot_histogram(df, column_name):\n    # Write code below\n    return plt",
        expectedKeywords: ["figure", "hist", "bins", "title"],
        solutionDescription: "Call plt.figure(figsize=(8, 5)), render using plt.hist(df[column_name], bins=20), set title, and return plt."
      },
      {
        questionText: "Write a Seaborn plotting function 'render_scatterplot(df, x_col, y_col, hue_col)' that sets a 'whitegrid' style, renders a scatterplot of x vs y with hue color mapping, and returns the plot axes.",
        starterCode: "import seaborn as sns\nimport matplotlib.pyplot as plt\n\ndef render_scatterplot(df, x_col, y_col, hue_col):\n    # Write code below\n    return None",
        expectedKeywords: ["set_theme", "scatterplot", "x", "y", "hue"],
        solutionDescription: "Call sns.set_theme(style='whitegrid'), draw usingax = sns.scatterplot(data=df, x=x_col, y=y_col, hue=hue_col), and return ax."
      }
    ]
  }
};
async function generateQuizForDay(dayNumber) {
  const course = getCourseForDay(dayNumber);
  const topicTitle = getTopicTitleForDay(dayNumber);
  if (PRESET_DAILY_QUIZZES[dayNumber]) {
    const data = PRESET_DAILY_QUIZZES[dayNumber];
    return {
      dayNumber,
      courseSlug: course.slug,
      topicTitle: data.topicTitle,
      mcqs: data.mcqs,
      coding: data.coding
    };
  }
  const ai = getAi();
  if (!ai) {
    return {
      dayNumber,
      courseSlug: course.slug,
      topicTitle,
      mcqs: SUBJECT_FALLBACKS[course.slug]?.mcqs || SUBJECT_FALLBACKS.python.mcqs,
      coding: SUBJECT_FALLBACKS[course.slug]?.coding || SUBJECT_FALLBACKS.python.coding
    };
  }
  try {
    const prompt = `
Generate a high-quality Data Science Daily Test quiz in JSON format for Day ${dayNumber}.
Course stage: ${course.name}.
Topic Focus: "${topicTitle}".

Important Structure instructions:
Return a JSON object containing EXACTLY:
{
  "dayNumber": ${dayNumber},
  "courseSlug": "${course.slug}",
  "topicTitle": "${topicTitle}",
  "mcqs": [
    {
      "questionText": "A precise, technical question covering ${topicTitle}",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOption": 0, // 0-indexed integer of the correct answer
      "explanation": "Brief context explanation of why this answer is correct"
    } // ... provide EXACTLY 8 MCQs
  ],
  "coding": [
    {
      "questionText": "Detailed description of python coding challenge targeting ${topicTitle}",
      "starterCode": "def solution_fn(...):\\n    # Write Python code here",
      "expectedKeywords": ["keyword1", "keyword2"],
      "solutionDescription": "Brief explanation of how to construct the correct solution"
    } // ... provide EXACTLY 2 Coding challenges
  ]
}

Ensure your output is strictly valid JSON, containing no explanation text, and wrapped inside markdown code blocks.
`;
    console.log(`[Gemini API] Generating test for Day ${dayNumber} (${course.slug})...`);
    const resp = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt
    });
    const respText = resp.text || "";
    let jsonString = respText.trim();
    if (jsonString.startsWith("```json")) {
      jsonString = jsonString.slice(7);
    } else if (jsonString.startsWith("```")) {
      jsonString = jsonString.slice(3);
    }
    if (jsonString.endsWith("```")) {
      jsonString = jsonString.slice(0, -3);
    }
    jsonString = jsonString.trim();
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && Array.isArray(parsed.mcqs) && parsed.mcqs.length === 8 && Array.isArray(parsed.coding) && parsed.coding.length === 2) {
        return parsed;
      }
      throw new Error("Parsed JSON has invalid structure or length of lists");
    } catch (parseErr) {
      console.warn("[Gemini API] JSON parsing or structure failure, falling back: ", parseErr, "Raw output was: ", respText);
    }
  } catch (err) {
    console.error("[Gemini API] Request error:", err);
  }
  return {
    dayNumber,
    courseSlug: course.slug,
    topicTitle,
    mcqs: SUBJECT_FALLBACKS[course.slug]?.mcqs || SUBJECT_FALLBACKS.python.mcqs,
    coding: SUBJECT_FALLBACKS[course.slug]?.coding || SUBJECT_FALLBACKS.python.coding
  };
}
async function generateQuizFromMaterial(materialText, dayNumber, courseSlug, topicTitle) {
  const ai = getAi();
  if (!ai) {
    throw new Error("Gemini API Key is not configured. Please set GEMINI_API_KEY in the Secrets settings.");
  }
  const prompt = `
You are an expert Data Science and AI educator.
We have received the following uploaded/inserted course content material for Day ${dayNumber} (Subject Slug: "${courseSlug}", Topic: "${topicTitle}"):

--- BEGIN COURSE MATERIAL ---
${materialText}
--- END COURSE MATERIAL ---

Your task is to analyze this course material and generate a high-quality educational quiz in JSON format containing EXACTLY 10 questions in total:
- 8 Multiple Choice Questions (MCQs) covering key concepts, code interpretations, or calculations directly related to the material.
- 2 Python coding exercises directly testing application or custom manipulation of concepts covered in the material.

Return a JSON object containing EXACTLY this structure:
{
  "dayNumber": ${dayNumber},
  "courseSlug": "${courseSlug}",
  "topicTitle": "${topicTitle}",
  "mcqs": [
    {
      "questionText": "A precise, technical question directly based on the uploaded material...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOption": 0, // 0-indexed integer of the correct answer (0, 1, 2, or 3)
      "explanation": "Brief context explanation of why this option is correct based on the material."
    } // ... provide EXACTLY 8 MCQs
  ],
  "coding": [
    {
      "questionText": "Detailed description of python coding challenge targeting concepts in the material...",
      "starterCode": "def solution_fn(...):\\n    # Write Python code here",
      "expectedKeywords": ["keyword1", "keyword2"],
      "solutionDescription": "Brief explanation of how to construct the correct solution"
    } // ... provide EXACTLY 2 Coding challenges
  ]
}

Ensure your output is strictly valid JSON, containing no conversational explanation text, and wrapped inside markdown code blocks.
`;
  console.log(`[Gemini API] Custom material quiz generating for Day ${dayNumber}...`);
  const resp = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt
  });
  const respText = resp.text || "";
  let jsonString = respText.trim();
  if (jsonString.startsWith("```json")) {
    jsonString = jsonString.slice(7);
  } else if (jsonString.startsWith("```")) {
    jsonString = jsonString.slice(3);
  }
  if (jsonString.endsWith("```")) {
    jsonString = jsonString.slice(0, -3);
  }
  jsonString = jsonString.trim();
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed && Array.isArray(parsed.mcqs) && parsed.mcqs.length === 8 && Array.isArray(parsed.coding) && parsed.coding.length === 2) {
      parsed.dayNumber = dayNumber;
      parsed.courseSlug = courseSlug;
      parsed.topicTitle = topicTitle;
      return parsed;
    }
    throw new Error("Parsed JSON has invalid structure or length of lists");
  } catch (parseErr) {
    console.error("[Gemini API] JSON parsing or structure failure:", parseErr, "Raw output:", respText);
    throw new Error("Failed to parse Gemini generated quiz. Ensure the provided material is clean text/code and try again.");
  }
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = 3e3;
app.use(express.json({ limit: "20mb" }));
var DB_FILE = path.join(process.cwd(), "db.json");
var DEFAULT_DB = {
  batches: [
    "Batch A (Data Science)",
    "Batch B (AI & ML)",
    "Batch C (Big Data)"
  ],
  students: [
    { id: "st-1", name: "Arjun Sharma", rollNumber: "DS2026-001", email: "arjun.sharma@college.edu", batch: "Batch A (Data Science)" },
    { id: "st-2", name: "Priya Patel", rollNumber: "DS2026-002", email: "priya.patel@college.edu", batch: "Batch A (Data Science)" },
    { id: "st-3", name: "Rohan Das", rollNumber: "DS2026-003", email: "rohan.das@college.edu", batch: "Batch A (Data Science)" }
  ],
  locks: {
    "Batch A (Data Science)": {
      batchName: "Batch A (Data Science)",
      unlockedCourses: ["python"],
      unlockedDays: [1, 2, 3],
      courseLockState: {
        python: false,
        numpy: true,
        pandas: true,
        ml: true,
        dl: true,
        nlp: true,
        genai: true,
        eda: true
      }
    }
  },
  submissions: [],
  quizzes: {},
  interviews: [],
  assessments: [],
  overrides: []
};
function readDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      const data = JSON.parse(content);
      if (!data.interviews) {
        data.interviews = [];
      }
      if (!data.assessments) {
        data.assessments = [];
      }
      if (!data.overrides) {
        data.overrides = [];
      }
      return data;
    }
  } catch (err) {
    console.error("Error reading database file, using fallback:", err);
  }
  writeDB(DEFAULT_DB);
  return DEFAULT_DB;
}
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to database file:", err);
  }
}
app.post("/api/auth/teacher", (req, res) => {
  const { password } = req.body;
  const teacherPassword = process.env.TEACHER_PASSWORD || "vinay@2003";
  if (password === teacherPassword) {
    res.json({ success: true, token: "teacher-session-token-" + Date.now().toString(36) });
  } else {
    res.status(401).json({ success: false, error: "Incorrect teacher password" });
  }
});
app.get("/api/db", (req, res) => {
  const db = readDB();
  res.json(db);
});
app.post("/api/batches", (req, res) => {
  const { batchName } = req.body;
  if (!batchName || typeof batchName !== "string") {
    res.status(400).json({ error: "Invalid batch name" });
    return;
  }
  const db = readDB();
  const trimmed = batchName.trim();
  if (db.batches.includes(trimmed)) {
    res.status(400).json({ error: "Batch already exists" });
    return;
  }
  db.batches.push(trimmed);
  db.locks[trimmed] = {
    batchName: trimmed,
    unlockedCourses: ["python"],
    unlockedDays: [1, 2],
    courseLockState: {
      python: false,
      numpy: true,
      pandas: true,
      ml: true,
      dl: true,
      nlp: true,
      genai: true,
      eda: true
    }
  };
  writeDB(db);
  res.json({ success: true, batches: db.batches, locks: db.locks });
});
app.post("/api/students", (req, res) => {
  const { name, rollNumber, email, phoneNumber, batch } = req.body;
  if (!name || !rollNumber || !batch) {
    res.status(400).json({ error: "Missing required student attributes" });
    return;
  }
  const db = readDB();
  const newStudent = {
    id: "st-" + Date.now().toString(36),
    name: name.trim(),
    rollNumber: rollNumber.trim().toUpperCase(),
    email: (email || "").trim(),
    phoneNumber: (phoneNumber || "").trim(),
    batch: batch.trim()
  };
  const exists = db.students.some((s) => s.rollNumber.toLowerCase() === newStudent.rollNumber.toLowerCase());
  if (exists) {
    res.status(400).json({ error: `Roll Number ${newStudent.rollNumber} is already registered` });
    return;
  }
  db.students.push(newStudent);
  writeDB(db);
  res.json({ success: true, student: newStudent, students: db.students });
});
app.post("/api/students/import", (req, res) => {
  const { textData, batch } = req.body;
  if (!textData || !batch) {
    res.status(400).json({ error: "Missing textData or batch" });
    return;
  }
  const db = readDB();
  const lines = textData.split("\n");
  const imported = [];
  let duplicateCount = 0;
  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    let name = "";
    let rollNumber = "";
    let email = "";
    let phoneNumber = "";
    if (line.includes(",") || line.includes("	")) {
      const delimiter = line.includes("	") ? "	" : ",";
      const parts = line.split(delimiter);
      rollNumber = parts[0]?.trim() || "";
      name = parts[1]?.trim() || "";
      email = parts[2]?.trim() || "";
      phoneNumber = parts[3]?.trim() || "";
    } else {
      const parts = line.split(/\s+/);
      if (parts.length >= 2) {
        rollNumber = parts[0].trim();
        name = parts.slice(1).join(" ").trim();
      } else {
        rollNumber = line;
        name = "Student " + rollNumber;
      }
    }
    if (!rollNumber || !name) continue;
    rollNumber = rollNumber.toUpperCase();
    const exists = db.students.some((s) => s.rollNumber.toUpperCase() === rollNumber.toUpperCase());
    if (exists) {
      duplicateCount++;
      continue;
    }
    const student = {
      id: "st-" + Math.random().toString(36).substring(2, 9),
      name,
      rollNumber,
      email,
      phoneNumber,
      batch
    };
    imported.push(student);
    db.students.push(student);
  }
  writeDB(db);
  res.json({
    success: true,
    importedCount: imported.length,
    duplicateCount,
    students: db.students
  });
});
app.delete("/api/students/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.students = db.students.filter((s) => s.id !== id);
  writeDB(db);
  res.json({ success: true, students: db.students });
});
app.get("/api/quiz/:day", async (req, res) => {
  const day = parseInt(req.params.day, 10);
  const regenerate = req.query.regenerate === "true";
  if (isNaN(day) || day < 1 || day > 200) {
    res.status(400).json({ error: "Day must be between 1 and 200" });
    return;
  }
  const db = readDB();
  if (!regenerate && db.quizzes && db.quizzes[day]) {
    res.json(db.quizzes[day]);
    return;
  }
  if (!db.quizzes) db.quizzes = {};
  try {
    const quiz = await generateQuizForDay(day);
    db.quizzes[day] = quiz;
    writeDB(db);
    res.json(quiz);
  } catch (error) {
    console.error("Quiz generation error:", error);
    res.status(500).json({ error: "Failed to generate quiz questions" });
  }
});
app.post("/api/quiz/:day/override", (req, res) => {
  const day = parseInt(req.params.day, 10);
  const quizData = req.body;
  if (isNaN(day) || day < 1 || day > 200) {
    res.status(400).json({ error: "Day must be between 1 and 200" });
    return;
  }
  const db = readDB();
  if (!db.quizzes) db.quizzes = {};
  db.quizzes[day] = quizData;
  writeDB(db);
  res.json({ success: true, quiz: quizData });
});
app.post("/api/quiz/generate-from-material", async (req, res) => {
  const { materialText, dayNumber, courseSlug, topicTitle } = req.body;
  const day = parseInt(dayNumber, 10);
  if (!materialText || !materialText.trim()) {
    res.status(400).json({ error: "Course content material text is required to generate questions." });
    return;
  }
  if (isNaN(day) || day < 1 || day > 200) {
    res.status(400).json({ error: "Selected Day must be between 1 and 200 and represent an active day to override." });
    return;
  }
  try {
    const slug = courseSlug || "python";
    const topic = topicTitle || `Course Material Chapter - Day ${day}`;
    const customQuiz = await generateQuizFromMaterial(materialText, day, slug, topic);
    const db = readDB();
    if (!db.quizzes) db.quizzes = {};
    db.quizzes[day] = customQuiz;
    writeDB(db);
    res.json({ success: true, quiz: customQuiz });
  } catch (error) {
    console.error("Failed generating material quiz:", error);
    res.status(500).json({ error: error.message || "Failed to parse or generate quiz from supplied teaching content." });
  }
});
app.post("/api/submissions", (req, res) => {
  const { studentId, studentName, rollNumber, batch, dayNumber, courseSlug, score, mcqScores, codingSubmissions, selectedMCQAnswers } = req.body;
  if (!studentId || isNaN(dayNumber)) {
    res.status(400).json({ error: "Missing required submission parameters" });
    return;
  }
  const db = readDB();
  const submission = {
    id: "sub-" + Date.now().toString(36),
    studentId,
    studentName,
    rollNumber,
    batch,
    dayNumber,
    courseSlug,
    score: Number(score),
    mcqScores: Number(mcqScores),
    codingSubmissions: codingSubmissions || [],
    selectedMCQAnswers: selectedMCQAnswers || {},
    submittedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.submissions = db.submissions.filter((sub) => !(sub.studentId === studentId && sub.dayNumber === dayNumber));
  db.submissions.push(submission);
  writeDB(db);
  res.json({ success: true, submission });
});
app.post("/api/lock-status", (req, res) => {
  const { batchName, unlockedCourses, unlockedDays, courseLockState } = req.body;
  if (!batchName) {
    res.status(400).json({ error: "Batch name is required" });
    return;
  }
  const db = readDB();
  db.locks[batchName] = {
    batchName,
    unlockedCourses: unlockedCourses || [],
    unlockedDays: unlockedDays || [],
    courseLockState: courseLockState || {}
  };
  writeDB(db);
  res.json({ success: true, locks: db.locks });
});
app.post("/api/assessments/submit", (req, res) => {
  const { studentId, studentName, rollNumber, batch, courseSlug, score } = req.body;
  if (!studentId || !courseSlug || score === void 0) {
    res.status(400).json({ error: "Missing required parameters to submit assessment." });
    return;
  }
  const db = readDB();
  if (!db.assessments) db.assessments = [];
  const submission = {
    id: "asm-" + Date.now().toString(36),
    studentId,
    studentName,
    rollNumber,
    batch,
    courseSlug,
    score: Number(score),
    submittedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const index = db.assessments.findIndex((a) => a.studentId === studentId && a.courseSlug === courseSlug);
  if (index !== -1) {
    if (Number(score) > db.assessments[index].score) {
      db.assessments[index].score = Number(score);
      db.assessments[index].submittedAt = submission.submittedAt;
    }
  } else {
    db.assessments.push(submission);
  }
  writeDB(db);
  res.json({ success: true, assessments: db.assessments });
});
app.post("/api/overrides/submit", (req, res) => {
  const { studentId, courseSlug, resetAttempts, eligibilityBypass } = req.body;
  if (!studentId || !courseSlug) {
    res.status(400).json({ error: "Missing required student ID or course slug." });
    return;
  }
  const db = readDB();
  if (!db.overrides) db.overrides = [];
  db.overrides = db.overrides.filter((o) => !(o.studentId === studentId && o.courseSlug === courseSlug));
  db.overrides.push({
    id: "ovr-" + Date.now().toString(36),
    studentId,
    courseSlug,
    resetAttempts: !!resetAttempts,
    eligibilityBypass: !!eligibilityBypass
  });
  if (resetAttempts) {
    if (db.interviews) {
      db.interviews = db.interviews.filter((item) => !(item.studentId === studentId && item.subject.toLowerCase() === courseSlug.toLowerCase()));
    }
  }
  writeDB(db);
  res.json({ success: true, overrides: db.overrides });
});
var aiClient2 = null;
function getAi2() {
  if (aiClient2) return aiClient2;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
    try {
      aiClient2 = new GoogleGenAI2({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      return aiClient2;
    } catch (e) {
      console.error("Failed to initialize GoogleGenAI client:", e);
    }
  }
  return null;
}
app.post("/api/interview/chat", async (req, res) => {
  const { subject, difficulty, messages, customMaterial, isResume } = req.body;
  if (!subject || !difficulty) {
    res.status(400).json({ error: "Missing required parameters: subject or difficulty." });
    return;
  }
  const ai = getAi2();
  if (!ai) {
    res.status(503).json({ error: "Gemini API key is not configured in the Portal setup. Please ask the administrator to supply process.env.GEMINI_API_KEY." });
    return;
  }
  const userMsgsCount = (messages || []).filter((m) => m.role === "user").length;
  if (userMsgsCount >= 5) {
    res.json({
      role: "assistant",
      content: "Thank you for completing all 5 questions in the interview! Your session has been received and scored logs are being processed. Please finalize your interview by clicking on 'Complete & Retrieve Report'.",
      isComplete: true
    });
    return;
  }
  let systemInstruction = "";
  if (isResume) {
    systemInstruction = `You are an elite, highly professional Data Science Technical Recruiter at "Quality Thought Academy".
Your task is to conduct an interactive, step-by-step oral technical interview with a student candidate on the subject of data science, tailored specifically based on their RESUME at "${difficulty}" difficulty.

Follow these strict rules:
1. Speak in a helpful, professional, polite, and encouraging tone. Keep your responses short, concise, and focused.
2. Ask exactly 5 technical questions, formulating them entirely around the student's resume credentials (e.g., their stated tech stack, coding projects, databases, and work claims), but checking their theoretical/practical coding understanding.
3. Ask exactly ONE question at a time. Never ask multiple questions in a single response, nor ask multi-part questions that are too long.
4. If the student answers a question, briefly acknowledge (e.g. correct/excellent) and immediately ask the next question.
5. Always state the question number in your greeting (e.g., "Here is Question X of 5").
6. The interview consists of exactly 5 questions.
7. Once the user has answered the 5th question, thank them professionally and tell them that the interview session is complete and to click the 'Complete and Get Report' button to generate their final score and report.

Candidate Resume Details:
--- BEGIN RESUME ---
${customMaterial || "General Placement Resume Content"}
--- END RESUME ---`;
  } else {
    systemInstruction = `You are a professional, expert Data Science Technical Recruiter at "Quality Thought Academy".
Your task is to conduct an interactive, step-by-step oral technical interview with a student on the subject of "${subject}" at "${difficulty}" difficulty.

Follow these strict rules:
1. Speak in a helpful, professional, polite, and encouraging tone. Keep your responses short and clear.
2. Ask exactly ONE technical question at a time. Never ask multiple questions in a single response.
3. If the student answers a question, briefly acknowledge if their response was correct or offer a tiny transition, and immediately ask the next question.
4. Always state the question number in your greeting (e.g., "Here is Question X of 5").
5. The interview consists of exactly 5 questions.
6. Once the user has answered the 5th question, thank them professionally and tell them that the interview session is complete and to click the 'Complete and Get Report' button to generate their final score and report.`;
    if (customMaterial && customMaterial.trim()) {
      systemInstruction += `

The interview MUST be based directly on the following uploaded study material/syllabus reference document (e.g. PDF text extracts, CSV structures, Excel formulas sheet or notes paste):
--- BEGIN STUDY MATERIAL ---
${customMaterial}
--- END STUDY MATERIAL ---

Ensure you formulate your technical questions specifically around the methods, formulas, functions, data structures, or concepts covered in this study material.`;
    }
  }
  try {
    const formattedContents = (messages || []).map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));
    if (formattedContents.length === 0) {
      formattedContents.push({
        role: "user",
        parts: [{ text: `Hello! I am ready to begin my interview for ${subject} at ${difficulty} difficulty. Please introduce yourself and ask me the very first technical question (Question 1 of 5).` }]
      });
    }
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7
      }
    });
    const reply = response.text || "Could you please repeat your thoughts?";
    res.json({
      role: "assistant",
      content: reply,
      isComplete: false
    });
  } catch (err) {
    console.error("[Gemini API] Interview chat error:", err);
    res.status(500).json({ error: `AI chat invocation failed: ${err.message}` });
  }
});
app.post("/api/interview/evaluate", async (req, res) => {
  const { studentId, studentName, rollNumber, batch, subject, difficulty, messages, customMaterial, isResume } = req.body;
  if (!studentId || !subject || !difficulty || !messages) {
    res.status(400).json({ error: "Missing required parameters to perform final evaluation." });
    return;
  }
  const ai = getAi2();
  if (!ai) {
    res.status(503).json({ error: "Gemini API key is not configured inside the environment secrets." });
    return;
  }
  const transcript = (messages || []).map((m) => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");
  let prompt = "";
  if (isResume) {
    prompt = `Review this complete RESUME-BASED placement mock interview transcript targeting data science at "${difficulty}" level.
Candidate Identity: ${studentName} (Roll Number: ${rollNumber}) in Batch ${batch}.
Subject Track: ${subject}.

Evaluation Reference Document (Candidate's Resume):
--- BEGIN RESUME ---
${customMaterial || "General Resume details"}
--- END RESUME ---`;
  } else {
    prompt = `Review this complete tech interview transcript for the subject "${subject}" at "${difficulty}" level.
Student Identity: ${studentName} (Roll Number: ${rollNumber}) in ${batch}.`;
    if (customMaterial && customMaterial.trim()) {
      prompt += `

The interview was specifically tailored based on this study/data material document:
--- BEGIN STUDY MATERIAL ---
${customMaterial}
--- END STUDY MATERIAL ---`;
    }
  }
  prompt += `

Evaluate the candidate's technical responses, accuracy, claims consistency, practical programming aptitude, and logical clarity based exclusively on their replies in this interview transcript.

Transcript:
"""
${transcript}
"""`;
  const systemInstruction = `You are a high-level academic technical committee advisor evaluation system.
You inspect transcripts of student interviews and output constructive scores and details.
You MUST respond with a JSON object containing the technical score, summary, strengths, improvements, and a beautiful detailed report in clean markdown format.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "Final core score from 0 to 100 based on accuracy and technical competency."
            },
            summary: {
              type: Type.STRING,
              description: "General summary of the performance (2-3 sentences)."
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of top 2-3 specific developer strengths detected."
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of top 2-3 technical gaps that need improvement."
            },
            detailedEvaluation: {
              type: Type.STRING,
              description: "In-depth markdown content detailing correctness, conceptual clarity, syntax, and custom suggestions for improvement."
            }
          },
          required: ["score", "summary", "strengths", "improvements", "detailedEvaluation"]
        }
      }
    });
    const parsedReport = JSON.parse(response.text || "{}");
    const db = readDB();
    if (!db.interviews) {
      db.interviews = [];
    }
    const newInterview = {
      id: "int-" + Date.now().toString(36),
      studentId,
      studentName,
      rollNumber,
      batch,
      subject,
      difficulty,
      messages: messages || [],
      report: parsedReport,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.interviews.push(newInterview);
    writeDB(db);
    res.json({ success: true, interview: newInterview });
  } catch (err) {
    console.error("[Gemini API] Evaluation error:", err);
    res.status(500).json({ error: `AI Evaluation synthesis failed: ${err.message}` });
  }
});
app.get("/api/interviews", (req, res) => {
  const db = readDB();
  res.json(db.interviews || []);
});
app.get("/api/interviews/student/:studentId", (req, res) => {
  const { studentId } = req.params;
  const db = readDB();
  const list = (db.interviews || []).filter((item) => item.studentId === studentId);
  res.json(list);
});
app.post("/api/student/login", (req, res) => {
  const { rollNumber, phoneNumber, batch } = req.body;
  if (!rollNumber || !batch || !phoneNumber) {
    res.status(400).json({ error: "Missing identity credentials. Batch, Roll Number, and Phone Number are required." });
    return;
  }
  const db = readDB();
  const student = db.students.find(
    (s) => s.batch === batch && s.rollNumber.toUpperCase() === rollNumber.trim().toUpperCase()
  );
  if (student) {
    const sPhone = student.phoneNumber ? student.phoneNumber.trim().replace(/\D/g, "") : "";
    const qPhone = phoneNumber.trim().replace(/\D/g, "");
    if (!sPhone) {
      student.phoneNumber = phoneNumber.trim();
      writeDB(db);
      res.json({ success: true, student });
    } else if (sPhone === qPhone) {
      res.json({ success: true, student });
    } else {
      res.status(401).json({ success: false, error: "Authentication failed. The Phone Number does not match the registered record." });
    }
  } else {
    res.status(404).json({ success: false, error: "Student not found in this batch" });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Express Backend] Service online at http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.mjs.map
