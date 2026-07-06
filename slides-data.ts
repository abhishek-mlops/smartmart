import { SlideContent, QuizQuestion } from '../types';

export const DEFAULT_SLIDES: SlideContent[] = [
  {
    id: 'slide-1',
    category: 'PRODIGY INFOTECH INTERNSHIP',
    title: 'Design and Development of Java-Based Console Applications',
    subtitle: 'Internship Project Report — Prodigy InfoTech',
    presenterNotes: 'Welcome the audience, professors, and examiners. State your name (Madan Billava) and your academic background (MSc Software Technology at AIMIT, St. Aloysius). Explain that this presentation reports on the development of four robust console applications during your internship at Prodigy InfoTech, strengthening your hands-on Java engineering skills.',
    aboutItems: [
      { label: 'Presented by', value: 'Madan Billava' },
      { label: 'Degree', value: 'MSc Software Technology' },
      { label: 'Institution', value: 'AIMIT, St. Aloysius (Deemed to be University)' },
      { label: 'Academic Year', value: '2026–2027' }
    ]
  },
  {
    id: 'slide-2',
    category: 'INTERNSHIP OVERVIEW',
    title: 'About the Internship',
    presenterNotes: 'Introduce the internship metadata. Company is Prodigy InfoTech. The duration was one month from 15 May 2026 to 15 June 2026. Explain that your role was Java Development Intern. Highlight the four core focus areas: Core Java language mechanics, software problem solving, OOP architecture (classes, inheritance, encapsulation), and building complete console-based application logic.',
    aboutItems: [
      { label: 'Company', value: 'Prodigy InfoTech' },
      { label: 'Duration', value: '15 May 2026 – 15 June 2026' },
      { label: 'Role', value: 'Java Development Intern' },
      { label: 'Focus Areas', value: 'Core Java, Problem Solving, OOP, Console Application Development' }
    ]
  },
  {
    id: 'slide-3',
    category: 'PROJECT SCOPE',
    title: 'Project Overview',
    subtitle: 'Four Java console applications were developed during the internship to strengthen Core Java concepts through hands-on implementation.',
    cards: [
      {
        title: 'Temperature Converter',
        description: 'Convert between Celsius, Fahrenheit, and Kelvin scales using formula-based mathematical equations.',
        icon: 'Thermometer'
      },
      {
        title: 'Number Guessing Game',
        description: 'An interactive numbers game with random target generation, conditional validation, and smart attempt tracking.',
        icon: 'Gamepad2'
      },
      {
        title: 'Contact Management System',
        description: 'Full CRUD contact listing system utilizing memory-efficient Java Collection ArrayList structures.',
        icon: 'Users'
      },
      {
        title: 'Sudoku Solver',
        description: 'An advanced 9×9 Sudoku board solver implementing recursive depth-first backtracking search.',
        icon: 'Grid3X3'
      }
    ],
    presenterNotes: 'Describe the scope of the internship deliverables. Explain that rather than working on theoretical setups, you developed 4 distinct functional modules. Walk through each of the four briefly: Temperature Converter, Number Guessing Game, Contact Manager, and Sudoku Solver. State that they scale from simple calculations up to complex recursive backtracking state search algorithms.'
  },
  {
    id: 'slide-4',
    category: 'PROBLEM & OBJECTIVES',
    title: 'Problem Statement & Objectives',
    bulletPoints: [
      'Bridge the learning gap: Transition students from passive reading of Java syntax to active programming logic.',
      'Establish robust coding fundamentals: Learn to parse input streams safely, manage loop bounds, and handle edge cases.',
      'Apply Object-Oriented Principles: Build modular classes with encapsulation, protecting data with accessor/mutator methods.',
      'Master Collections & Data Structures: Practice dynamic listing, search indexes, and pointer logic using the Java Collections Framework.',
      'Explore Algorithmic Recursive Backtracking: Master complex search tree exploration, state caching, and grid validations.'
    ],
    presenterNotes: 'Discuss the pedagogical problem: many students understand Java syntax from textbooks (the "Theory" side) but fail when designing logic or algorithms (the "Practical Need"). Explain that the core objective was developing complete projects from scratch, understanding exception-safe user inputs, managing standard arrays and ArrayList collections, and structuring complex logical recursion models like Sudoku.'
  },
  {
    id: 'slide-5',
    category: 'TECH STACK',
    title: 'Technologies Used',
    cards: [
      {
        title: 'Java JDK',
        description: 'Core runtime and compiler, leveraging modern LTS features of the language.',
        icon: 'Coffee',
        meta: 'LTS Version'
      },
      {
        title: 'VS Code',
        description: 'Lightweight code editor equipped with Java compiler and debug extensions.',
        icon: 'Code2',
        meta: 'IDE Workspace'
      },
      {
        title: 'Git & GitHub',
        description: 'Distributed version control and remote code hosting repository.',
        icon: 'GitBranch',
        meta: 'Version Control'
      },
      {
        title: 'Scanner & ArrayList',
        description: 'Capture console streams securely and allocate list records dynamically.',
        icon: 'Database',
        meta: 'Std Library'
      },
      {
        title: 'OOP Principles',
        description: 'Applied encapsulation, constructor signatures, and model modularity.',
        icon: 'Boxes',
        meta: 'Design Paradigm'
      }
    ],
    presenterNotes: 'Outline the technology suite. Mention that you utilized Java JDK as the compiler. VS Code with standard extension packs served as your primary integrated development environment. Git and GitHub were used to maintain your repository history. Point out that `java.util.Scanner` was key to capturing terminal inputs, while `java.util.ArrayList` allowed dynamic memory allocation for the Contact card list without hardcoded size bounds.'
  },
  {
    id: 'slide-6',
    category: 'ARCHITECTURE',
    title: 'System Architecture',
    subtitle: 'Each of the four applications follows a consistent three-layer architecture — from user input through Java logic to console output.',
    processSteps: [
      { step: '1', title: 'User Input Layer', description: 'Captured dynamically via console interface & Java Scanner stream reader, with prompt validation.' },
      { step: '2', title: 'Java Logic Controller', description: 'Core calculation logic, data sorting, collection lookups, or recursive backtracking constraints.' },
      { step: '3', title: 'Terminal Output View', description: 'Results, formatted tabular sheets, or grid solutions print directly back to the stdout stream.' }
    ],
    presenterNotes: 'Explain the structural engineering of your console programs. They are not messy, single-file scripts! Each follows a decoupled Three-Layer architecture: the Input parsing layer (validating type matching and bound limits), the Business Logic layer (formulas, game state changes, collection filters, and solver recurse loops), and the Output renderer layer (formatting console cells, tabular columns, or colorized results).'
  },
  {
    id: 'slide-7',
    category: 'FEATURES & ALGORITHMS',
    title: 'Functional Features & Algorithms',
    cards: [
      {
        title: '1. Temperature Converter',
        description: 'Formulas: [°F] = [°C] × 9/5 + 32 and [K] = [°C] + 273.15. Fully reversible paths for Celsius, Fahrenheit, and Kelvin scales.',
        icon: 'Thermometer'
      },
      {
        title: '2. Number Guessing Game',
        description: 'Uses java.util.Random to seed a target. While loop controls limited player attempt tokens. Evaluates guesses with binary-search style hints.',
        icon: 'Gamepad2'
      },
      {
        title: '3. Contact Management System',
        description: 'Implements full CRUD (Create, Read, Update, Delete) with helper methods. Encapsulates phone validations, email structures, and record indices.',
        icon: 'Users'
      },
      {
        title: '4. Sudoku Solver',
        description: 'A 9×9 grid recursive depth-first solver. Scans unassigned coordinates, tries cells 1-9, validates 3x3 box, and backtracks upon collision.',
        icon: 'Grid3X3'
      }
    ],
    presenterNotes: 'Dive deeper into the technical mechanics of each application. Note the math formulas in the temperature converter. Detail how the guessing game uses `Random.nextInt` and tracks loop limits. Show that the Contact list models contacts as class objects inside a dynamic list. Highlight the Sudoku Solver as a depth-first search (DFS) over a state space of empty boxes.'
  },
  {
    id: 'slide-8',
    category: 'PROCESS',
    title: 'Development Process',
    processSteps: [
      { step: '1', title: 'Requirement Analysis', description: 'Drafted UML templates, identified console menus, and set system objectives.' },
      { step: '2', title: 'Planning & Architecture', description: 'Selected data structures (ArrayList vs Arrays) and modeled recursive backtracking states.' },
      { step: '3', title: 'Clean Coding', description: 'Wrote object-oriented, reusable Java routines adhering to Java naming conventions.' },
      { step: '4', title: 'Rigorous Testing', description: 'Prepared unit test logs verifying negative bounds, empty arrays, and unsolvable grids.' },
      { step: '5', title: 'Debugging Loop', description: 'Systematically tracked call stack trace paths, fixing array index and input mismatches.' },
      { step: '6', title: 'Documentation & Delivery', description: 'Pushed polished code to GitHub, created detailed markdown logs, and finalized reports.' }
    ],
    presenterNotes: 'Walk the audience through your software development lifecycle (SDLC). Emphasize that your process was systematic and iterative. Before typing any code, you planned out the control flow. Testing was extensive, targeting typical edge cases such as entering letters in temperature prompts, searching for non-existent contacts, or solving invalid/unsolvable Sudoku configurations.'
  },
  {
    id: 'slide-9',
    category: 'RESULTS & LEARNINGS',
    title: 'Testing Results & Key Learnings',
    testStatus: [
      { app: 'Temperature Converter', status: 'Pass', badge: 'Validated Formulas' },
      { app: 'Number Guessing Game', status: 'Pass', badge: 'Attempt Counter OK' },
      { app: 'Contact Management System', status: 'Pass', badge: 'In-Memory CRUD Stable' },
      { app: 'Sudoku Solver', status: 'Pass', badge: 'Recursive Solves Confirmed' }
    ],
    bulletPoints: [
      'OOP Encapsulation: Mastered writing custom entity classes with private properties and controlled access.',
      'Dynamic Collections: Understood the inner performance and elasticity of Java Collections, particularly ArrayList.',
      'Recursive Tree Parsing: Gained deep intuition of backtracking call stacks, parameter variables, and memory heap states.',
      'Terminal Handling: Safely caught input type exceptions, protecting console applications from crashing during wrong input formats.',
      'Version Control Discipline: Maintained structured commit records, resolving merge nodes and managing release tags.'
    ],
    presenterNotes: 'Present the successful test status of all four applications. Highlight that they passed both structural and input validation scenarios. Share your personal growth highlights: transitioning to encapsulated class writing, appreciating dynamic lists over fixed-width arrays, and mastering recursion and backtracking.'
  },
  {
    id: 'slide-10',
    category: 'LOOKING AHEAD',
    title: 'Future Enhancements & Conclusion',
    bulletPoints: [
      'JavaFX GUI Integration: Transition the console terminal layout to a responsive desktop canvas application.',
      'JDBC MySQL Connection: Link the Contact Manager to a real relational database, persisting contacts permanently.',
      'Cloud Ingestion & REST: Sync records dynamically to Google Cloud SQL or Firestore structures.',
      'Sudoku Board Generator: Implement a generator algorithm that carves puzzles with adjustable difficulty scales.',
      'Fuzzy Search Filters: Build advanced search options to index contact cards by prefix, tag, or email pattern.'
    ],
    presenterNotes: 'Conclude the presentation. Explain that while these console applications are highly robust, they serve as excellent scaffolding. Future extensions include linking them with JDBC to database engines like MySQL or cloud SQL, adding full graphical UI views using JavaFX, and writing generator algorithms. Thank your internship mentors, faculty, and audience. Open the floor for Questions.'
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Which collection was used in the Contact Management System to store contact cards dynamically?",
    options: ["java.util.LinkedList", "java.util.ArrayList", "java.util.HashMap", "Standard fixed-size Array []"],
    correctIndex: 1,
    explanation: "ArrayList is ideal because it allows dynamic resizing as contacts are added or deleted, while providing O(1) random-access speed."
  },
  {
    id: 2,
    question: "What core algorithm was implemented to solve 9x9 Sudoku boards?",
    options: ["Binary Search", "Dijkstra's Algorithm", "Recursive Backtracking", "Breadth-First Search (BFS)"],
    correctIndex: 2,
    explanation: "Recursive Backtracking is a Depth-First search technique that assigns digits, validates board constraints, and undoes changes (backtracks) if a dead-end is reached."
  },
  {
    id: 3,
    question: "Which class in Java standard utility package was utilized to capture input streams from the console terminal?",
    options: ["java.io.BufferedReader", "java.util.Scanner", "java.io.FileReader", "java.lang.System"],
    correctIndex: 1,
    explanation: "java.util.Scanner was utilized to parse primitive types and strings easily from the standard input stream (System.in)."
  },
  {
    id: 4,
    question: "What temperature scale represents absolute zero as exactly 0?",
    options: ["Celsius", "Fahrenheit", "Kelvin", "Rankine"],
    correctIndex: 2,
    explanation: "Kelvin represents the thermodynamic absolute temperature scale where absolute zero is defined as 0 K."
  },
  {
    id: 5,
    question: "In Object-Oriented Programming, what does 'Encapsulation' primarily mean?",
    options: [
      "Inheriting functions from parent classes",
      "Hiding internal state and exposing them only via secure methods like getters and setters",
      "Overloading mathematical operators with new behaviors",
      "Compiling Java code into bytecode (.class files)"
    ],
    correctIndex: 1,
    explanation: "Encapsulation keeps fields private and exposes them safely through public getter and setter methods to validate parameters and hide object state."
  },
  {
    id: 6,
    question: "What is the time complexity of searching a value in an unsorted ArrayList of size N by name?",
    options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
    correctIndex: 2,
    explanation: "Since the list is unsorted, you must traverse up to N contacts to find the target name, making it an O(N) linear search."
  },
  {
    id: 7,
    question: "What happens when a recursive backtracking algorithm has no base cases or terminating conditions?",
    options: [
      "It completes successfully and instantly.",
      "It triggers a StackOverflowError at runtime due to endless frames being added to the memory call stack.",
      "The compiler flags a syntax error and blocks compilation.",
      "The Java garbage collector deletes the call stack automatically."
    ],
    correctIndex: 1,
    explanation: "Infinite recursion adds nested activation records to the thread call stack until memory is exhausted, throwing a StackOverflowError."
  },
  {
    id: 8,
    question: "Which of the following represents the correct conversion formula from Celsius to Fahrenheit?",
    options: [
      "F = C * 1.8 + 32",
      "F = (C - 32) * 5/9",
      "F = C + 273.15",
      "F = C * 5/9 - 32"
    ],
    correctIndex: 0,
    explanation: "Multiplying by 9/5 (or 1.8) and adding 32 converts Celsius coordinates directly to Fahrenheit."
  }
];

export const JAVA_CODES = {
  temperature: `import java.util.Scanner;

public class TemperatureConverter {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.println("=== Java Temperature Converter ===");
        
        while (true) {
            System.out.print("\\nEnter temperature value (or type 'exit' to quit): ");
            String input = scanner.next();
            if (input.equalsIgnoreCase("exit")) break;
            
            double value;
            try {
                value = Double.parseDouble(input);
            } catch (NumberFormatException e) {
                System.out.println("❌ Invalid decimal format. Try again.");
                continue;
            }
            
            System.out.print("Enter source unit (C / F / K): ");
            char fromUnit = scanner.next().toUpperCase().charAt(0);
            
            System.out.print("Enter destination unit (C / F / K): ");
            char toUnit = scanner.next().toUpperCase().charAt(0);
            
            double result = convert(value, fromUnit, toUnit);
            if (Double.isNaN(result)) {
                System.out.println("❌ Invalid scale selected. Use C, F, or K.");
            } else {
                System.out.printf("⚡ Result: %.2f %s = %.2f %s\\n", value, fromUnit, result, toUnit);
            }
        }
        System.out.println("Thank you for using Temperature Converter!");
        scanner.close();
    }
    
    public static double convert(double val, char from, char to) {
        if (from == to) return val;
        
        // Normalize to Celsius first
        double celsius = 0;
        if (from == 'C') celsius = val;
        else if (from == 'F') celsius = (val - 32) * 5.0 / 9.0;
        else if (from == 'K') celsius = val - 273.15;
        else return Double.NaN;
        
        // Convert from Celsius to destination
        if (to == 'C') return celsius;
        else if (to == 'F') return (celsius * 9.0 / 5.0) + 32;
        else if (to == 'K') return celsius + 273.15;
        else return Double.NaN;
    }
}`,
  guessing: `import java.util.Random;
import java.util.Scanner;

public class NumberGuessingGame {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Random random = new Random();
        
        System.out.println("=== Java Number Guessing Game ===");
        int targetNumber = random.nextInt(100) + 1; // 1 to 100
        int attempts = 0;
        int maxAttempts = 10;
        
        System.out.println("I have chosen a secret integer between 1 and 100.");
        System.out.println("You have " + maxAttempts + " attempts to guess it!");
        
        while (attempts < maxAttempts) {
            System.out.print("\\nEnter your guess: ");
            if (!scanner.hasNextInt()) {
                System.out.println("❌ Invalid input. Please enter an integer.");
                scanner.next(); // clear buffer
                continue;
            }
            
            int guess = scanner.nextInt();
            attempts++;
            
            if (guess == targetNumber) {
                System.out.println("🎉 Congratulations! You guessed the number in " + attempts + " attempts!");
                return;
            } else if (guess < targetNumber) {
                System.out.println("📈 Too LOW! Try a higher number. Attempts remaining: " + (maxAttempts - attempts));
            } else {
                System.out.println("📉 Too HIGH! Try a lower number. Attempts remaining: " + (maxAttempts - attempts));
            }
        }
        
        System.out.println("\\n💀 Game Over! You used all attempts. The secret number was: " + targetNumber);
        scanner.close();
    }
}`,
  contacts: `import java.util.ArrayList;
import java.util.Scanner;

class Contact {
    private String name;
    private String phone;
    private String email;

    public Contact(String name, String phone, String email) {
        this.name = name;
        this.phone = phone;
        this.email = email;
    }

    // Getters and Setters (Encapsulation)
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    @Override
    public String toString() {
        return String.format("Name: %-15s | Phone: %-12s | Email: %-20s", name, phone, email);
    }
}

public class ContactManager {
    private static ArrayList<Contact> contacts = new ArrayList<>();

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.println("=== Java Contact Manager (Memory Database) ===");
        
        while (true) {
            System.out.println("\\nMenu:");
            System.out.println("1. Add Contact");
            System.out.println("2. View All Contacts");
            System.out.println("3. Update Contact");
            System.out.println("4. Delete Contact");
            System.out.println("5. Exit");
            System.out.print("Choose option (1-5): ");
            
            int choice = scanner.nextInt();
            scanner.nextLine(); // consume newline
            
            switch (choice) {
                case 1:
                    System.out.print("Enter name: ");
                    String name = scanner.nextLine();
                    System.out.print("Enter phone: ");
                    String phone = scanner.nextLine();
                    System.out.print("Enter email: ");
                    String email = scanner.nextLine();
                    contacts.add(new Contact(name, phone, email));
                    System.out.println("✅ Contact added successfully!");
                    break;
                case 2:
                    if (contacts.isEmpty()) {
                        System.out.println("📭 Contact list is empty.");
                    } else {
                        System.out.println("\\n--- Contacts Directory ---");
                        for (int i = 0; i < contacts.size(); i++) {
                            System.out.println((i + 1) + ". " + contacts.get(i));
                        }
                    }
                    break;
                case 3:
                    System.out.print("Enter index to update (1-" + contacts.size() + "): ");
                    int upIdx = scanner.nextInt() - 1;
                    scanner.nextLine();
                    if (upIdx >= 0 && upIdx < contacts.size()) {
                        Contact c = contacts.get(upIdx);
                        System.out.print("New name (current: " + c.getName() + "): ");
                        String newName = scanner.nextLine();
                        if (!newName.isEmpty()) c.setName(newName);
                        System.out.print("New phone (current: " + c.getPhone() + "): ");
                        String newPhone = scanner.nextLine();
                        if (!newPhone.isEmpty()) c.setPhone(newPhone);
                        System.out.print("New email (current: " + c.getEmail() + "): ");
                        String newEmail = scanner.nextLine();
                        if (!newEmail.isEmpty()) c.setEmail(newEmail);
                        System.out.println("✅ Contact updated successfully!");
                    } else {
                        System.out.println("❌ Invalid index.");
                    }
                    break;
                case 4:
                    System.out.print("Enter index to delete (1-" + contacts.size() + "): ");
                    int delIdx = scanner.nextInt() - 1;
                    if (delIdx >= 0 && delIdx < contacts.size()) {
                        contacts.remove(delIdx);
                        System.out.println("✅ Contact deleted successfully!");
                    } else {
                        System.out.println("❌ Invalid index.");
                    }
                    break;
                case 5:
                    System.out.println("Exiting. Goodbye!");
                    scanner.close();
                    return;
                default:
                    System.out.println("❌ Invalid choice. Try again.");
            }
        }
    }
}`,
  sudoku: `public class SudokuSolver {
    private static final int SIZE = 9;

    public static void main(String[] args) {
        int[][] board = {
            {5, 3, 0, 0, 7, 0, 0, 0, 0},
            {6, 0, 0, 1, 9, 5, 0, 0, 0},
            {0, 9, 8, 0, 0, 0, 0, 6, 0},
            {8, 0, 0, 0, 6, 0, 0, 0, 3},
            {4, 0, 0, 8, 0, 3, 0, 0, 1},
            {7, 0, 0, 0, 2, 0, 0, 0, 6},
            {0, 6, 0, 0, 0, 0, 2, 8, 0},
            {0, 0, 0, 4, 1, 9, 0, 0, 5},
            {0, 0, 0, 0, 8, 0, 0, 7, 9}
        };

        System.out.println("=== Unsolved Sudoku Board ===");
        printBoard(board);

        if (solve(board)) {
            System.out.println("\\n✅ Sudoku Board Solved Successfully:");
            printBoard(board);
        } else {
            System.out.println("\\n❌ This Sudoku board has no valid solution!");
        }
    }

    public static boolean solve(int[][] board) {
        for (int row = 0; row < SIZE; row++) {
            for (int col = 0; col < SIZE; col++) {
                if (board[row][col] == 0) { // Empty cell
                    for (int number = 1; number <= 9; number++) {
                        if (isValid(board, row, col, number)) {
                            board[row][col] = number; // Assign digit
                            
                            if (solve(board)) { // Recurse
                                return true;
                            }
                            
                            board[row][col] = 0; // Backtrack
                        }
                    }
                    return false; // Triggers backtracking
                }
            }
        }
        return true; // Solved
    }

    private static boolean isValid(int[][] board, int row, int col, int number) {
        // Row Constraint
        for (int i = 0; i < SIZE; i++) {
            if (board[row][i] == number) return false;
        }

        // Column Constraint
        for (int i = 0; i < SIZE; i++) {
            if (board[i][col] == number) return false;
        }

        // 3x3 Grid Constraint
        int boxRowStart = row - row % 3;
        int boxColStart = col - col % 3;
        for (int r = boxRowStart; r < boxRowStart + 3; r++) {
            for (int c = boxColStart; c < boxColStart + 3; c++) {
                if (board[r][c] == number) return false;
            }
        }

        return true;
    }

    private static void printBoard(int[][] board) {
        for (int r = 0; r < SIZE; r++) {
            if (r % 3 == 0 && r != 0) System.out.println("------+------+------");
            for (int c = 0; c < SIZE; c++) {
                if (c % 3 == 0 && c != 0) System.out.print("|");
                System.out.print(board[r][c] == 0 ? ". " : board[r][c] + " ");
            }
            System.out.println();
        }
    }
}`
};
