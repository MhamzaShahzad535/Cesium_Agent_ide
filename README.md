# Cesium IDE v2

A web-based interactive development environment for creating 3D geospatial applications using CesiumJS with integrated TiTiler support for Cloud Optimized GeoTIFF (COG) visualization.

## Features

- **3D Globe Visualization**: Interactive 3D earth using CesiumJS
- **COG Support**: Load and visualize Cloud Optimized GeoTIFFs via TiTiler
- **Multi-layer Management**: Add optical and SAR imagery layers
- **Real-time Tile Serving**: Integration with TiTiler for dynamic tile generation
- **Bounding Box Controls**: Define custom areas of interest
- **Layer Management**: Add, remove, and toggle imagery layers
- **Modern UI**: Clean, responsive interface with dark theme

## Screenshots



## Prerequisites

- Python 3.8+
- Node.js (for development server)
- Modern web browser with WebGL support

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/cesium-ide.git
cd cesium-ide
```

### 2. Set Up Python Environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install TiTiler
pip install titiler[application]
```

### 3. Install Dependencies

```bash
# If using Node.js development server
npm install
```

## Usage

### Starting the TiTiler Server

```bash
# Activate virtual environment first
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Start TiTiler server
titiler serve --host 0.0.0.0 --port 8000
```

### Starting the Development Server

```bash
# In a new terminal, navigate to cesium-ide-v2 folder
cd cesium-ide-v2

# Start development server (using Vite or similar)
npm run dev
```

### Accessing the Application

1. Open your web browser
2. Navigate to `http://localhost:3000` (or your dev server port)
3. Ensure TiTiler is running at `http://127.0.0.1:8000`

## Configuration

### TiTiler Base URL

The application connects to TiTiler at `http://127.0.0.1:8000` by default. You can modify this in the interface or update the default in `src/main.js`.

### Default COG URLs

Update the default COG URLs in `index.html`:

```html
<!-- Optical imagery URL -->
<textarea id="opticalUrl" rows="2">https://your-cog-url-here.tif</textarea>

<!-- SAR imagery URL -->
<textarea id="sarUrl" rows="2">https://your-sar-cog-url-here.tif</textarea>
```

## Project Structure

```
cesium-ide/
├── cesium-ide-v2/           # Main application
│   ├── src/
│   │   └── main.js          # Core application logic
│   ├── index.html           # Main HTML file
│   └── package.json         # Node.js dependencies
├── venv/                    # Python virtual environment
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

## API Endpoints

The application uses these TiTiler endpoints:

- `GET /cog/info?url={cog_url}` - Get COG metadata
- `GET /cog/WebMercatorQuad/tilejson.json?url={cog_url}` - Get tile JSON
- `GET /cog/WebMercatorQuad/tiles/{z}/{x}/{y}.png?url={cog_url}` - Get tiles
- `GET /docs` - TiTiler API documentation

## Supported COG Sources

- **Public COGs**: Any publicly accessible COG URL
- **AWS S3**: Sentinel-2, Landsat collections
- **Google Cloud Storage**: Various satellite imagery
- **Custom COGs**: Your own hosted COG files

### Example COG URLs

```javascript
// Landsat 8
"https://landsat-pds.s3.amazonaws.com/c1/L8/139/045/LC08_L1TP_139045_20170304_20170316_01_T1/LC08_L1TP_139045_20170304_20170316_01_T1_B4.TIF"

// Hurricane Harvey imagery
"https://storage.googleapis.com/pdd-stac/disasters/hurricane-harvey/0831/20170831_172754_101c_3b_Visual.tif"
```

## Features in Detail

### Adding Imagery Layers

1. **Optical Imagery**: Paste COG URL in the optical field and click "Add Optical"
2. **SAR Imagery**: Paste COG URL in the SAR field and click "Add SAR"
3. **Custom Bounds**: Set bounding box coordinates for specific areas

### Layer Management

- **Toggle Visibility**: Use layer controls to show/hide layers
- **Remove Layers**: Right-click on layers to remove them
- **Layer Ordering**: Drag layers to reorder them

### Navigation

- **Mouse Controls**:
  - Left click + drag: Rotate view
  - Right click + drag: Pan
  - Scroll wheel: Zoom
- **Touch Controls**: Pinch to zoom, drag to pan

## Troubleshooting

### Common Issues

1. **TiTiler Server Not Running**
   ```
   Error: Failed to fetch from http://127.0.0.1:8000
   ```
   **Solution**: Start TiTiler server with `titiler serve --port 8000`

2. **COG 404 Errors**
   ```
   Error: HTTP response code: 404
   ```
   **Solution**: Verify the COG URL is accessible and correct

3. **CORS Issues**
   **Solution**: Ensure TiTiler is started with proper CORS settings

4. **WebGL Not Supported**
   **Solution**: Use a modern browser with WebGL enabled

### Debug Mode

Enable debug logging by opening browser console (F12) to see detailed error messages.

## Development

### Building for Production

```bash
npm run build
```

### Running Tests

```bash
npm test
```

### Code Style

This project follows standard JavaScript and HTML formatting. Use Prettier for consistent code formatting.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Dependencies

### Frontend
- **CesiumJS**: 3D globe and mapping engine
- **Modern JavaScript**: ES6+ features

### Backend
- **TiTiler**: Cloud Optimized GeoTIFF tile server
- **FastAPI**: Web framework for TiTiler
- **Rasterio**: Geospatial raster processing

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [CesiumJS](https://cesium.com/) for the 3D mapping platform
- [TiTiler](https://developmentseed.org/titiler/) for COG tile serving
- [Development Seed](https://developmentseed.org/) for TiTiler development
- [Sentinel Hub](https://www.sentinel-hub.com/) for satellite imagery

## Support

- **Documentation**: [CesiumJS Docs](https://cesium.com/learn/)
- **TiTiler Docs**: [TiTiler Documentation](https://developmentseed.org/titiler/)
- **Issues**: [GitHub Issues](https://github.com/yourusername/cesium-ide/issues)

## Roadmap

- [ ] Add vector data support
- [ ] Implement user authentication
- [ ] Add data export capabilities
- [ ] Support for more imagery formats
- [ ] Advanced styling controls
- [ ] Plugin system for extensions

---

**Made with ❤️ for the geospatial community**