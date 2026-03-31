<svelte:head>
	<title>Agentation — Demo</title>
</svelte:head>

<main>
	<header>
		<h1>Agentation Demo</h1>
		<p>Click any element on this page to annotate it. Use <kbd>Cmd+Shift+A</kbd> to toggle the toolbar.</p>
	</header>

	<section class="hero">
		<h2>Visual Feedback for AI Coding Agents</h2>
		<p>
			Agentation bridges communication between developers and AI coding agents.
			Click elements, add notes, and generate structured output that agents can understand.
		</p>
		<div class="cta-group">
			<button class="btn-primary">Get Started</button>
			<button class="btn-secondary">Learn More</button>
		</div>
	</section>

	<section class="features">
		<h3>Features</h3>
		<div class="feature-grid">
			<div class="feature-card">
				<div class="feature-icon">&#9998;</div>
				<h4>Element Annotation</h4>
				<p>Click any element to add feedback with precise structural data.</p>
			</div>
			<div class="feature-card">
				<div class="feature-icon">&#128196;</div>
				<h4>Markdown Export</h4>
				<p>Copy structured output with CSS selectors, positions, and context.</p>
			</div>
			<div class="feature-card">
				<div class="feature-icon">&#9889;</div>
				<h4>MCP Integration</h4>
				<p>Send annotations directly to Claude Code via the Model Context Protocol.</p>
			</div>
			<div class="feature-card">
				<div class="feature-icon">&#127912;</div>
				<h4>Design Mode</h4>
				<p>Place wireframe components and rearrange page sections visually.</p>
			</div>
		</div>
	</section>

	<section class="demo-content">
		<h3>Sample Content</h3>
		<p>Try annotating these elements:</p>

		<div class="card-list">
			<article class="card">
				<h4>Dashboard Widget</h4>
				<div class="stat">
					<span class="stat-value">2,847</span>
					<span class="stat-label">Active Users</span>
				</div>
				<div class="stat-bar">
					<div class="stat-bar-fill" style="width: 72%"></div>
				</div>
			</article>

			<article class="card">
				<h4>Recent Activity</h4>
				<ul class="activity-list">
					<li>User signed up <time>2m ago</time></li>
					<li>Order #1234 placed <time>5m ago</time></li>
					<li>Comment posted <time>12m ago</time></li>
				</ul>
			</article>

			<article class="card">
				<h4>Quick Actions</h4>
				<div class="action-group">
					<button class="action-btn">New Post</button>
					<button class="action-btn">Upload</button>
					<button class="action-btn">Settings</button>
				</div>
			</article>
		</div>

		<form class="sample-form" onsubmit={(e) => e.preventDefault()}>
			<h4>Contact Form</h4>
			<label>
				Name
				<input type="text" placeholder="Your name" />
			</label>
			<label>
				Email
				<input type="email" placeholder="you@example.com" />
			</label>
			<label>
				Message
				<textarea placeholder="Your message..." rows="3"></textarea>
			</label>
			<button type="submit" class="btn-primary">Send Message</button>
		</form>
	</section>

	<footer>
		<p>Built with Agentation &mdash; Svelte 5 Edition</p>
	</footer>
</main>

<style>
	main {
		max-width: 900px;
		margin: 0 auto;
		padding: 40px 24px 120px;
	}

	header {
		margin-bottom: 40px;
	}

	h1 {
		font-size: 32px;
		margin: 0 0 8px;
	}

	header p {
		color: #666;
		margin: 0;
	}

	kbd {
		display: inline-block;
		padding: 2px 6px;
		font-size: 12px;
		background: #f0f0f0;
		border: 1px solid #ddd;
		border-radius: 4px;
		font-family: 'SF Mono', Monaco, monospace;
	}

	.hero {
		background: linear-gradient(135deg, #0088ff10, #6155f510);
		border: 1px solid #0088ff20;
		border-radius: 16px;
		padding: 40px;
		margin-bottom: 40px;
		text-align: center;
	}

	.hero h2 {
		font-size: 28px;
		margin: 0 0 12px;
	}

	.hero p {
		color: #555;
		max-width: 500px;
		margin: 0 auto 24px;
	}

	.cta-group {
		display: flex;
		gap: 12px;
		justify-content: center;
	}

	.btn-primary {
		padding: 10px 24px;
		background: #0088ff;
		color: white;
		border: none;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: filter 0.15s;
	}

	.btn-primary:hover {
		filter: brightness(1.1);
	}

	.btn-secondary {
		padding: 10px 24px;
		background: transparent;
		color: #0088ff;
		border: 1px solid #0088ff;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
	}

	h3 {
		font-size: 22px;
		margin: 0 0 16px;
	}

	.feature-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 16px;
		margin-bottom: 40px;
	}

	.feature-card {
		background: white;
		border: 1px solid #eee;
		border-radius: 12px;
		padding: 20px;
	}

	.feature-icon {
		font-size: 24px;
		margin-bottom: 8px;
	}

	.feature-card h4 {
		margin: 0 0 6px;
		font-size: 15px;
	}

	.feature-card p {
		margin: 0;
		font-size: 13px;
		color: #666;
	}

	.card-list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 16px;
		margin: 16px 0 32px;
	}

	.card {
		background: white;
		border: 1px solid #eee;
		border-radius: 12px;
		padding: 20px;
	}

	.card h4 {
		margin: 0 0 12px;
		font-size: 15px;
	}

	.stat {
		display: flex;
		flex-direction: column;
		margin-bottom: 12px;
	}

	.stat-value {
		font-size: 28px;
		font-weight: 700;
		color: #0088ff;
	}

	.stat-label {
		font-size: 12px;
		color: #888;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.stat-bar {
		height: 6px;
		background: #f0f0f0;
		border-radius: 3px;
		overflow: hidden;
	}

	.stat-bar-fill {
		height: 100%;
		background: #0088ff;
		border-radius: 3px;
		transition: width 0.5s ease;
	}

	.activity-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.activity-list li {
		padding: 8px 0;
		border-bottom: 1px solid #f5f5f5;
		display: flex;
		justify-content: space-between;
		font-size: 13px;
	}

	.activity-list li:last-child {
		border-bottom: none;
	}

	.activity-list time {
		color: #999;
		font-size: 12px;
	}

	.action-group {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.action-btn {
		padding: 6px 14px;
		background: #f5f5f5;
		border: 1px solid #eee;
		border-radius: 6px;
		font-size: 13px;
		cursor: pointer;
		transition: background 0.15s;
	}

	.action-btn:hover {
		background: #eee;
	}

	.sample-form {
		background: white;
		border: 1px solid #eee;
		border-radius: 12px;
		padding: 24px;
		max-width: 480px;
	}

	.sample-form h4 {
		margin: 0 0 16px;
	}

	.sample-form label {
		display: block;
		margin-bottom: 12px;
		font-size: 13px;
		font-weight: 500;
		color: #444;
	}

	.sample-form input,
	.sample-form textarea {
		display: block;
		width: 100%;
		margin-top: 4px;
		padding: 8px 12px;
		border: 1px solid #ddd;
		border-radius: 6px;
		font-size: 14px;
		font-family: inherit;
	}

	.sample-form input:focus,
	.sample-form textarea:focus {
		outline: none;
		border-color: #0088ff;
		box-shadow: 0 0 0 3px #0088ff20;
	}

	footer {
		text-align: center;
		padding: 40px 0;
		color: #999;
		font-size: 13px;
	}
</style>
