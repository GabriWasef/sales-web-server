from flask import Flask, render_template

app = Flask(__name__, static_folder="static", template_folder="templates")

@app.route('/')
def index():
    """Pagina principale dell'applicazione"""
    return render_template('index.html')  # index.html deve essere in /templates

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
