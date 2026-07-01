$PythonPath = "C:\Users\prath\AppData\Local\Programs\Python\Python311\python.exe"

Write-Host "Starting Backend..."
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit -Command `"cd D:\industrial-brain\backend; & '$PythonPath' -m pip install -r requirements.txt; & '$PythonPath' -m uvicorn app.main:app --reload --port 8000`""

Write-Host "Starting AI Service..."
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit -Command `"cd D:\industrial-brain\ai_service; & '$PythonPath' -m pip install -r requirements.txt; & '$PythonPath' -m uvicorn main:app --reload --port 8001`""

Write-Host "Starting Frontend..."
# Assuming node/npm might be in PATH now if restarted, otherwise we can't reliably launch it. But the user said they installed it.
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit -Command `"cd D:\industrial-brain\frontend; npm install; npm run dev`""

Write-Host "All processes started in new windows!"
