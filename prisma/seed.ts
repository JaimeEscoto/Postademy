import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const categories = await Promise.all(
    [
      { name: "Programming", slug: "programming" },
      { name: "AI Literature", slug: "ai-literature" },
      { name: "Science", slug: "science" },
    ].map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        update: {},
        create: c,
      }),
    ),
  );

  const programming = categories.find((c) => c.slug === "programming")!;
  const aiLiterature = categories.find((c) => c.slug === "ai-literature")!;

  const demoAuthor = await prisma.user.upsert({
    where: { username: "postademy-team" },
    update: {},
    create: {
      username: "postademy-team",
      name: "Postademy Team",
      email: "team@postademy.com",
      image: "https://api.dicebear.com/9.x/thumbs/svg?seed=postademy-team",
    },
  });

  const lessonPost = await prisma.post.upsert({
    where: { slug: "intro-to-javascript-closures" },
    update: {},
    create: {
      title: "Intro to JavaScript Closures",
      slug: "intro-to-javascript-closures",
      type: "lesson",
      categoryId: programming.id,
      authorId: demoAuthor.id,
      coverImageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200",
      body: `# Intro to JavaScript Closures

A **closure** is the combination of a function bundled together with references to its
surrounding state (the *lexical environment*). In other words, a closure gives a function
access to its outer scope, even after the outer function has finished executing.

## A simple example

\`\`\`js
function makeCounter() {
  let count = 0;
  return function increment() {
    count += 1;
    return count;
  };
}

const counter = makeCounter();
counter(); // 1
counter(); // 2
\`\`\`

Every time \`makeCounter\` runs, it creates a new \`count\` variable and a new \`increment\`
function that "closes over" it. That's the closure.

## Why closures matter

- They let you create **private variables** without classes.
- They power patterns like memoization, debouncing, and module patterns.
- They're the mechanism behind React hooks like \`useState\`.

Take the quiz below to check your understanding!`,
    },
  });

  const existingQuiz = await prisma.quiz.findUnique({ where: { postId: lessonPost.id } });
  if (!existingQuiz) {
    await prisma.quiz.create({
      data: {
        postId: lessonPost.id,
        questions: {
          create: [
            {
              text: "What is a closure in JavaScript?",
              order: 0,
              options: {
                create: [
                  { text: "A function bundled with its lexical scope", isCorrect: true },
                  { text: "A way to close a browser tab", isCorrect: false },
                  { text: "A CSS layout technique", isCorrect: false },
                  { text: "A type of loop", isCorrect: false },
                ],
              },
            },
            {
              text: "In the makeCounter example, why does count persist between calls?",
              order: 1,
              options: {
                create: [
                  { text: "Because count is a global variable", isCorrect: false },
                  { text: "Because the returned function closes over count", isCorrect: true },
                  { text: "Because JavaScript caches all variables", isCorrect: false },
                ],
              },
            },
            {
              text: "Which React feature relies on closures?",
              order: 2,
              options: {
                create: [
                  { text: "CSS Modules", isCorrect: false },
                  { text: "useState and other hooks", isCorrect: true },
                  { text: "JSX syntax", isCorrect: false },
                ],
              },
            },
          ],
        },
      },
    });
  }

  await prisma.post.upsert({
    where: { slug: "build-a-personal-portfolio-site" },
    update: {},
    create: {
      title: "Build a Personal Portfolio Site",
      slug: "build-a-personal-portfolio-site",
      type: "project",
      categoryId: aiLiterature.id,
      authorId: demoAuthor.id,
      coverImageUrl: "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=1200",
      body: `# Build a Personal Portfolio Site

Put your skills to work! Build a small personal portfolio site (a single page is fine)
that includes:

1. A short bio.
2. Links to two or three projects you're proud of.
3. A way to contact you (email or social link).

Use any stack you like — plain HTML/CSS, React, or a site builder. When you're done,
deploy it (GitHub Pages, Vercel, Netlify — anything works) and submit the live URL or
repo link below for review.`,
    },
  });

  console.log("Seed complete:", {
    categories: categories.map((c) => c.name),
    posts: [lessonPost.title, "Build a Personal Portfolio Site"],
    demoAuthor: demoAuthor.username,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
