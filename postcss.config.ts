interface PostcssConfig {
  readonly plugins: Readonly<Record<string, object>>;
}

const config: PostcssConfig = { plugins: { "@tailwindcss/postcss": {} } };

export default config;
