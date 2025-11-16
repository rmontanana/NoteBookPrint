.PHONY: build dist clean install update-version help

# Default target
.DEFAULT_GOAL := build

# Build the plugin
build: dist

# Build and create distributable .jpl archive
dist:
	@echo "Building plugin..."
	npm run dist
	@echo "✅ Plugin built successfully!"

# Clean build artifacts
clean:
	@echo "Cleaning build artifacts..."
	rm -rf dist/
	rm -rf publish/
	@echo "✅ Clean complete!"

# Install dependencies
install:
	@echo "Installing dependencies..."
	npm install
	@echo "✅ Dependencies installed!"

# Update patch version
update-version:
	@echo "Updating version..."
	npm run updateVersion
	@echo "✅ Version updated!"

# Update plugin framework
update-framework:
	@echo "Updating plugin framework..."
	npm run update
	@echo "⚠️  Check webpack.config.js for any overwritten customizations!"

# Help target
help:
	@echo "Available targets:"
	@echo "  make build          - Build the plugin (default)"
	@echo "  make dist           - Build and create distributable .jpl archive"
	@echo "  make clean          - Remove build artifacts (dist/ and publish/)"
	@echo "  make install        - Install npm dependencies"
	@echo "  make update-version - Bump patch version number"
	@echo "  make update-framework - Update Joplin plugin framework"
	@echo "  make help           - Show this help message"
