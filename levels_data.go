package main

var levels = []Level{
	{
		ID:      1,
		Title:   "Wake Up, Gopher",
		Concept: "fmt.Println",
		Story:   "Gofi the gopher has just woken up in the Burrow of Beginnings. To leave the burrow, Gofi has to say hello to the world.",
		Lesson: "Every Go program starts in package main, inside func main(). " +
			"To print a line of text, use fmt.Println(\"your text\"). Text goes inside double quotes.",
		Task:     "Print exactly: Hello, Gopher!",
		Starter:  "package main\n\nimport \"fmt\"\n\nfunc main() {\n\t// Print your greeting here\n\n}\n",
		Hint:     "Inside main, write fmt.Println(\"Hello, Gopher!\"). Watch the comma and the exclamation mark.",
		Expected: "Hello, Gopher!\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tfmt.Println(\"Hello, Gopher!\")\n}\n",
	},
	{
		ID:      2,
		Title:   "Pack Your Bag",
		Concept: "Variables",
		Story:   "Before the journey, Gofi packs a bag. Gofi needs to remember its name and how many carrots are inside.",
		Lesson: "A variable stores a value. The short way is name := value, for example carrots := 3. " +
			"Go works out the type for you. fmt.Println can print several values separated by commas, and puts a space between them.",
		Task:     "Create a variable name with the value \"Gofi\" and a variable carrots with the value 3. Then print: Gofi has 3 carrots",
		Starter:  "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tname := \"Gofi\"\n\t// create carrots here\n\n\tfmt.Println(name, \"has\", ???, \"carrots\")\n}\n",
		Hint:     "Add carrots := 3 and replace ??? with carrots.",
		Expected: "Gofi has 3 carrots\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tname := \"Gofi\"\n\tcarrots := 3\n\tfmt.Println(name, \"has\", carrots, \"carrots\")\n}\n",
	},
	{
		ID:      3,
		Title:   "The Carrot Market",
		Concept: "Arithmetic",
		Story:   "At the market, carrots are sold in boxes. Gofi buys 4 boxes with 12 carrots in each, then eats 5 on the spot.",
		Lesson: "Go can do math with + - * / and %. Dividing two whole numbers (ints) drops the remainder, so 7 / 2 is 3. " +
			"The % operator gives the remainder, so 7 % 2 is 1.",
		Task: "Compute the carrots left (4 boxes × 12, minus 5) and print it. On a second line, print how many full bags of 10 that makes, " +
			"and on a third line, how many carrots are left over.",
		Starter:  "package main\n\nimport \"fmt\"\n\nfunc main() {\n\ttotal := 4*12 - 5\n\tfmt.Println(total)\n\t// print full bags of 10\n\n\t// print leftover carrots\n\n}\n",
		Hint:     "Use total / 10 for the bags and total % 10 for the leftovers.",
		Expected: "43\n4\n3\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\ttotal := 4*12 - 5\n\tfmt.Println(total)\n\tfmt.Println(total / 10)\n\tfmt.Println(total % 10)\n}\n",
	},
	{
		ID:      4,
		Title:   "The Bridge Guard",
		Concept: "if / else",
		Story:   "A grumpy guard blocks the bridge. Gofi may pass only with at least 10 carrots to pay the toll.",
		Lesson: "if checks a condition and runs a block only when it is true. else runs when it is false. " +
			"Comparisons are ==, !=, <, <=, >, >=. Go does not need parentheses around the condition, but the braces { } are required.",
		Task:     "Gofi has 7 carrots. If carrots is at least 10 print \"You may pass\", otherwise print \"Come back with more carrots\".",
		Starter:  "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tcarrots := 7\n\t// write your if / else here\n\n}\n",
		Hint:     "if carrots >= 10 { fmt.Println(\"You may pass\") } else { fmt.Println(\"Come back with more carrots\") }",
		Expected: "Come back with more carrots\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tcarrots := 7\n\tif carrots >= 10 {\n\t\tfmt.Println(\"You may pass\")\n\t} else {\n\t\tfmt.Println(\"Come back with more carrots\")\n\t}\n}\n",
	},
	{
		ID:      5,
		Title:   "Counting Stones",
		Concept: "for loops",
		Story:   "The river can be crossed on stepping stones. Gofi counts each stone out loud while hopping.",
		Lesson: "Go has one loop keyword: for. The classic form is for i := 1; i <= 5; i++ { ... }. " +
			"It starts i at 1, keeps going while i <= 5, and adds 1 after each round.",
		Task:     "Print \"Stone 1\" through \"Stone 5\", each on its own line, then print \"Across!\".",
		Starter:  "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tfor i := 1; i <= 5; i++ {\n\t\t// print the stone number\n\t}\n\t// print Across!\n}\n",
		Hint:     "Inside the loop: fmt.Println(\"Stone\", i). After the loop: fmt.Println(\"Across!\").",
		Expected: "Stone 1\nStone 2\nStone 3\nStone 4\nStone 5\nAcross!\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tfor i := 1; i <= 5; i++ {\n\t\tfmt.Println(\"Stone\", i)\n\t}\n\tfmt.Println(\"Across!\")\n}\n",
	},
	{
		ID:      6,
		Title:   "The Spell Book",
		Concept: "Functions",
		Story:   "A wise owl hands Gofi a spell book. A spell is a function: write it once, cast it many times.",
		Lesson: "Declare a function with func name(param type) returnType { ... } and send a value back with return. " +
			"For example: func double(n int) int { return n * 2 }.",
		Task:     "Write a function triple(n int) int that returns n times 3. main already prints triple(4) and triple(10).",
		Starter:  "package main\n\nimport \"fmt\"\n\n// write func triple here\n\nfunc main() {\n\tfmt.Println(triple(4))\n\tfmt.Println(triple(10))\n}\n",
		Hint:     "func triple(n int) int {\n\treturn n * 3\n}",
		Expected: "12\n30\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc triple(n int) int {\n\treturn n * 3\n}\n\nfunc main() {\n\tfmt.Println(triple(4))\n\tfmt.Println(triple(10))\n}\n",
	},
	{
		ID:      7,
		Title:   "The Berry Basket",
		Concept: "Slices",
		Story:   "In the forest, Gofi gathers berries into a basket. Some berries are big, some are tiny.",
		Lesson: "A slice is a list of values: berries := []int{4, 8, 15}. Add to it with berries = append(berries, 16). " +
			"len(berries) gives its length, and for _, b := range berries { ... } visits each value.",
		Task:     "Append 23 to the basket, then print how many berries there are and, on the next line, the sum of their sizes.",
		Starter:  "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tberries := []int{4, 8, 15, 16}\n\t// append 23\n\n\tsum := 0\n\t// add up every berry with a range loop\n\n\tfmt.Println(len(berries))\n\tfmt.Println(sum)\n}\n",
		Hint:     "berries = append(berries, 23), then for _, b := range berries { sum += b }",
		Expected: "5\n66\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tberries := []int{4, 8, 15, 16}\n\tberries = append(berries, 23)\n\tsum := 0\n\tfor _, b := range berries {\n\t\tsum += b\n\t}\n\tfmt.Println(len(berries))\n\tfmt.Println(sum)\n}\n",
	},
	{
		ID:      8,
		Title:   "The Map Maker",
		Concept: "Maps",
		Story:   "A map maker gopher keeps track of how far each village is. Gofi needs to look up the distance to Gotham.",
		Lesson: "A map links keys to values: dist := map[string]int{\"Gotham\": 7}. Read with dist[\"Gotham\"] and set with dist[\"Rome\"] = 12. " +
			"v, ok := dist[\"Paris\"] tells you whether a key exists: ok is false if it doesn't.",
		Task:     "Add \"Gopherville\" with distance 3. Print the distance to Gotham, then print whether \"Atlantis\" is in the map (true or false).",
		Starter:  "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tdist := map[string]int{\"Gotham\": 7, \"Rome\": 12}\n\t// add Gopherville\n\n\tfmt.Println(dist[\"Gotham\"])\n\t_, ok := dist[\"Atlantis\"]\n\t// print ok\n\n\tfmt.Println(len(dist))\n}\n",
		Hint:     "dist[\"Gopherville\"] = 3 and fmt.Println(ok). The last line should then print 3.",
		Expected: "7\nfalse\n3\n",
		Solution: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tdist := map[string]int{\"Gotham\": 7, \"Rome\": 12}\n\tdist[\"Gopherville\"] = 3\n\tfmt.Println(dist[\"Gotham\"])\n\t_, ok := dist[\"Atlantis\"]\n\tfmt.Println(ok)\n\tfmt.Println(len(dist))\n}\n",
	},
	{
		ID:      9,
		Title:   "Build a Friend",
		Concept: "Structs and methods",
		Story:   "Gofi meets other travellers. Each one has a name and a level. Time to describe them properly.",
		Lesson: "A struct groups related fields: type Gopher struct { Name string; Level int }. Make one with Gopher{Name: \"Gofi\", Level: 1}. " +
			"A method is a function attached to a type: func (g Gopher) Greet() string { ... }. Use fmt.Sprintf to build text, with %s for strings and %d for numbers.",
		Task:     "Write a method Greet on Gopher that returns \"Hi, I am <Name> (level <Level>)\". main prints it for two gophers.",
		Starter:  "package main\n\nimport \"fmt\"\n\ntype Gopher struct {\n\tName  string\n\tLevel int\n}\n\n// write func (g Gopher) Greet() string here\n\nfunc main() {\n\ta := Gopher{Name: \"Gofi\", Level: 9}\n\tb := Gopher{Name: \"Goldie\", Level: 4}\n\tfmt.Println(a.Greet())\n\tfmt.Println(b.Greet())\n}\n",
		Hint:     "func (g Gopher) Greet() string {\n\treturn fmt.Sprintf(\"Hi, I am %s (level %d)\", g.Name, g.Level)\n}",
		Expected: "Hi, I am Gofi (level 9)\nHi, I am Goldie (level 4)\n",
		Solution: "package main\n\nimport \"fmt\"\n\ntype Gopher struct {\n\tName  string\n\tLevel int\n}\n\nfunc (g Gopher) Greet() string {\n\treturn fmt.Sprintf(\"Hi, I am %s (level %d)\", g.Name, g.Level)\n}\n\nfunc main() {\n\ta := Gopher{Name: \"Gofi\", Level: 9}\n\tb := Gopher{Name: \"Goldie\", Level: 4}\n\tfmt.Println(a.Greet())\n\tfmt.Println(b.Greet())\n}\n",
	},
	{
		ID:      10,
		Title:   "The Gate of Errors",
		Concept: "Errors",
		Story:   "The final gate asks for a secret number. Go programs don't panic at bad input: they return an error and check it.",
		Lesson: "Functions that can fail return two values: a result and an error. errors.New(\"message\") makes an error, nil means no error. " +
			"Callers check: if err != nil { ... }.",
		Task: "Finish openGate(code int) (string, error): return \"Gate opened!\" and nil when code is 42, " +
			"otherwise return \"\" and an error with the message \"wrong code\". main tries 7 and then 42.",
		Starter: "package main\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\nfunc openGate(code int) (string, error) {\n\t// your code here\n\treturn \"\", errors.New(\"not done yet\")\n}\n\n" +
			"func main() {\n\tfor _, code := range []int{7, 42} {\n\t\tmsg, err := openGate(code)\n\t\tif err != nil {\n\t\t\tfmt.Println(\"Error:\", err)\n\t\t\tcontinue\n\t\t}\n\t\tfmt.Println(msg)\n\t}\n}\n",
		Hint:     "if code == 42 { return \"Gate opened!\", nil }\nreturn \"\", errors.New(\"wrong code\")",
		Expected: "Error: wrong code\nGate opened!\n",
		Solution: "package main\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\nfunc openGate(code int) (string, error) {\n\tif code == 42 {\n\t\treturn \"Gate opened!\", nil\n\t}\n\treturn \"\", errors.New(\"wrong code\")\n}\n\n" +
			"func main() {\n\tfor _, code := range []int{7, 42} {\n\t\tmsg, err := openGate(code)\n\t\tif err != nil {\n\t\t\tfmt.Println(\"Error:\", err)\n\t\t\tcontinue\n\t\t}\n\t\tfmt.Println(msg)\n\t}\n}\n",
	},
}
