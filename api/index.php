<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'daily_planner');

// Create connection
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check connection
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit();
}

$conn->set_charset('utf8mb4');

// Get request method and path
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = str_replace('/api/', '', $path);
$segments = array_filter(explode('/', $path));

// Route handling
$resource = $segments[0] ?? '';
$id = $segments[1] ?? null;

switch ($resource) {
    case 'tasks':
        handleTasks($conn, $method, $id);
        break;
    case 'events':
        handleEvents($conn, $method, $id);
        break;
    case 'sync':
        handleSync($conn, $method);
        break;
    case 'settings':
        handleSettings($conn, $method);
        break;
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Not found']);
}

$conn->close();

// Tasks handler
function handleTasks($conn, $method, $id) {
    switch ($method) {
        case 'GET':
            if ($id) {
                getTask($conn, $id);
            } else {
                getTasks($conn);
            }
            break;
        case 'POST':
            createTask($conn);
            break;
        case 'PUT':
            updateTask($conn, $id);
            break;
        case 'DELETE':
            deleteTask($conn, $id);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
    }
}

function getTasks($conn) {
    $date = $_GET['date'] ?? null;
    $startDate = $_GET['startDate'] ?? null;
    $endDate = $_GET['endDate'] ?? null;
    
    $sql = "SELECT * FROM tasks";
    $conditions = [];
    $params = [];
    $types = '';
    
    if ($date) {
        $conditions[] = "date = ?";
        $params[] = $date;
        $types .= 's';
    } elseif ($startDate && $endDate) {
        $conditions[] = "date BETWEEN ? AND ?";
        $params[] = $startDate;
        $params[] = $endDate;
        $types .= 'ss';
    }
    
    if (!empty($conditions)) {
        $sql .= " WHERE " . implode(' AND ', $conditions);
    }
    
    $sql .= " ORDER BY date ASC, start_time ASC";
    
    $stmt = $conn->prepare($sql);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    
    $tasks = [];
    while ($row = $result->fetch_assoc()) {
        $tasks[] = formatTask($row);
    }
    
    echo json_encode($tasks);
}

function getTask($conn, $id) {
    $stmt = $conn->prepare("SELECT * FROM tasks WHERE id = ?");
    $stmt->bind_param('s', $id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode(formatTask($row));
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Task not found']);
    }
}

function createTask($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $conn->prepare(
        "INSERT INTO tasks (id, title, description, start_time, end_time, date, completed, color, category, repeat_type, repeat_until, parent_id) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    
    $repeatType = $data['repeatType'] ?? 'none';
    $repeatUntil = $data['repeatUntil'] ?? null;
    $parentId = $data['parentId'] ?? null;
    
    $stmt->bind_param(
        'ssssssssssss',
        $data['id'],
        $data['title'],
        $data['description'],
        $data['startTime'],
        $data['endTime'],
        $data['date'],
        $data['completed'],
        $data['color'],
        $data['category'],
        $repeatType,
        $repeatUntil,
        $parentId
    );
    
    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(['id' => $data['id'], 'message' => 'Task created successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to create task']);
    }
}

function updateTask($conn, $id) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $conn->prepare(
        "UPDATE tasks SET title = ?, description = ?, start_time = ?, end_time = ?, 
         date = ?, completed = ?, color = ?, category = ?, repeat_type = ?, repeat_until = ?, parent_id = ? WHERE id = ?"
    );
    
    $repeatType = $data['repeatType'] ?? 'none';
    $repeatUntil = $data['repeatUntil'] ?? null;
    $parentId = $data['parentId'] ?? null;
    
    $stmt->bind_param(
        'ssssssssssss',
        $data['title'],
        $data['description'],
        $data['startTime'],
        $data['endTime'],
        $data['date'],
        $data['completed'],
        $data['color'],
        $data['category'],
        $repeatType,
        $repeatUntil,
        $parentId,
        $id
    );
    
    if ($stmt->execute()) {
        echo json_encode(['message' => 'Task updated successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update task']);
    }
}

function deleteTask($conn, $id) {
    $stmt = $conn->prepare("DELETE FROM tasks WHERE id = ?");
    $stmt->bind_param('s', $id);
    
    if ($stmt->execute()) {
        echo json_encode(['message' => 'Task deleted successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete task']);
    }
}

// Events handler (similar to tasks)
function handleEvents($conn, $method, $id) {
    switch ($method) {
        case 'GET':
            if ($id) {
                getEvent($conn, $id);
            } else {
                getEvents($conn);
            }
            break;
        case 'POST':
            createEvent($conn);
            break;
        case 'PUT':
            updateEvent($conn, $id);
            break;
        case 'DELETE':
            deleteEvent($conn, $id);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
    }
}

function getEvents($conn) {
    $date = $_GET['date'] ?? null;
    $startDate = $_GET['startDate'] ?? null;
    $endDate = $_GET['endDate'] ?? null;
    
    $sql = "SELECT * FROM events";
    $conditions = [];
    $params = [];
    $types = '';
    
    if ($date) {
        $conditions[] = "date = ?";
        $params[] = $date;
        $types .= 's';
    } elseif ($startDate && $endDate) {
        $conditions[] = "date BETWEEN ? AND ?";
        $params[] = $startDate;
        $params[] = $endDate;
        $types .= 'ss';
    }
    
    if (!empty($conditions)) {
        $sql .= " WHERE " . implode(' AND ', $conditions);
    }
    
    $sql .= " ORDER BY date ASC, start_time ASC";
    
    $stmt = $conn->prepare($sql);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    
    $events = [];
    while ($row = $result->fetch_assoc()) {
        $events[] = formatEvent($row);
    }
    
    echo json_encode($events);
}

function getEvent($conn, $id) {
    $stmt = $conn->prepare("SELECT * FROM events WHERE id = ?");
    $stmt->bind_param('s', $id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode(formatEvent($row));
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Event not found']);
    }
}

function createEvent($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $conn->prepare(
        "INSERT INTO events (id, title, description, start_time, end_time, date, location, color, category, repeat_type, repeat_until, parent_id) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    
    $repeatType = $data['repeatType'] ?? 'none';
    $repeatUntil = $data['repeatUntil'] ?? null;
    $parentId = $data['parentId'] ?? null;
    
    $stmt->bind_param(
        'ssssssssssss',
        $data['id'],
        $data['title'],
        $data['description'],
        $data['startTime'],
        $data['endTime'],
        $data['date'],
        $data['location'],
        $data['color'],
        $data['category'],
        $repeatType,
        $repeatUntil,
        $parentId
    );
    
    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(['id' => $data['id'], 'message' => 'Event created successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to create event']);
    }
}

function updateEvent($conn, $id) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $conn->prepare(
        "UPDATE events SET title = ?, description = ?, start_time = ?, end_time = ?, 
         date = ?, location = ?, color = ?, category = ?, repeat_type = ?, repeat_until = ?, parent_id = ? WHERE id = ?"
    );
    
    $repeatType = $data['repeatType'] ?? 'none';
    $repeatUntil = $data['repeatUntil'] ?? null;
    $parentId = $data['parentId'] ?? null;
    
    $stmt->bind_param(
        'ssssssssssss',
        $data['title'],
        $data['description'],
        $data['startTime'],
        $data['endTime'],
        $data['date'],
        $data['location'],
        $data['color'],
        $data['category'],
        $repeatType,
        $repeatUntil,
        $parentId,
        $id
    );
    
    if ($stmt->execute()) {
        echo json_encode(['message' => 'Event updated successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update event']);
    }
}

function deleteEvent($conn, $id) {
    $stmt = $conn->prepare("DELETE FROM events WHERE id = ?");
    $stmt->bind_param('s', $id);
    
    if ($stmt->execute()) {
        echo json_encode(['message' => 'Event deleted successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete event']);
    }
}

// Sync handler
function handleSync($conn, $method) {
    if ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        
        $tasks = $data['tasks'] ?? [];
        $events = $data['events'] ?? [];
        
        foreach ($tasks as $task) {
            $stmt = $conn->prepare(
                "INSERT INTO tasks (id, title, description, start_time, end_time, date, completed, color, category, repeat_type, repeat_until, parent_id, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                 title = VALUES(title), description = VALUES(description), start_time = VALUES(start_time),
                 end_time = VALUES(end_time), date = VALUES(date), completed = VALUES(completed),
                 color = VALUES(color), category = VALUES(category), repeat_type = VALUES(repeat_type),
                 repeat_until = VALUES(repeat_until), parent_id = VALUES(parent_id), updated_at = VALUES(updated_at)"
            );
            
            $repeatType = $task['repeatType'] ?? 'none';
            $repeatUntil = $task['repeatUntil'] ?? null;
            $parentId = $task['parentId'] ?? null;
            
            $stmt->bind_param(
                'ssssssssssssss',
                $task['id'],
                $task['title'],
                $task['description'],
                $task['startTime'],
                $task['endTime'],
                $task['date'],
                $task['completed'],
                $task['color'],
                $task['category'],
                $repeatType,
                $repeatUntil,
                $parentId,
                $task['createdAt'],
                $task['updatedAt']
            );
            
            $stmt->execute();
        }
        
        foreach ($events as $event) {
            $stmt = $conn->prepare(
                "INSERT INTO events (id, title, description, start_time, end_time, date, location, color, category, repeat_type, repeat_until, parent_id, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                 title = VALUES(title), description = VALUES(description), start_time = VALUES(start_time),
                 end_time = VALUES(end_time), date = VALUES(date), location = VALUES(location),
                 color = VALUES(color), category = VALUES(category), repeat_type = VALUES(repeat_type),
                 repeat_until = VALUES(repeat_until), parent_id = VALUES(parent_id), updated_at = VALUES(updated_at)"
            );
            
            $repeatType = $event['repeatType'] ?? 'none';
            $repeatUntil = $event['repeatUntil'] ?? null;
            $parentId = $event['parentId'] ?? null;
            
            $stmt->bind_param(
                'ssssssssssssss',
                $event['id'],
                $event['title'],
                $event['description'],
                $event['startTime'],
                $event['endTime'],
                $event['date'],
                $event['location'],
                $event['color'],
                $event['category'],
                $repeatType,
                $repeatUntil,
                $parentId,
                $event['createdAt'],
                $event['updatedAt']
            );
            
            $stmt->execute();
        }
        
        echo json_encode(['message' => 'Sync completed successfully']);
    } else {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
    }
}

// Settings handler
function handleSettings($conn, $method) {
    if ($method === 'GET') {
        $result = $conn->query("SELECT * FROM settings");
        $settings = [];
        while ($row = $result->fetch_assoc()) {
            $settings[$row['setting_key']] = $row['setting_value'];
        }
        echo json_encode($settings);
    } elseif ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        foreach ($data as $key => $value) {
            $stmt = $conn->prepare(
                "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
                 ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
            );
            $stmt->bind_param('ss', $key, $value);
            $stmt->execute();
        }
        echo json_encode(['message' => 'Settings updated successfully']);
    } else {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
    }
}

// Format functions
function formatTask($row) {
    return [
        'id' => $row['id'],
        'title' => $row['title'],
        'description' => $row['description'],
        'startTime' => $row['start_time'],
        'endTime' => $row['end_time'],
        'date' => $row['date'],
        'completed' => (bool)$row['completed'],
        'color' => $row['color'],
        'category' => $row['category'],
        'repeatType' => $row['repeat_type'] ?? 'none',
        'repeatUntil' => $row['repeat_until'],
        'parentId' => $row['parent_id'],
        'createdAt' => $row['created_at'],
        'updatedAt' => $row['updated_at']
    ];
}

function formatEvent($row) {
    return [
        'id' => $row['id'],
        'title' => $row['title'],
        'description' => $row['description'],
        'startTime' => $row['start_time'],
        'endTime' => $row['end_time'],
        'date' => $row['date'],
        'location' => $row['location'],
        'color' => $row['color'],
        'category' => $row['category'],
        'repeatType' => $row['repeat_type'] ?? 'none',
        'repeatUntil' => $row['repeat_until'],
        'parentId' => $row['parent_id'],
        'createdAt' => $row['created_at'],
        'updatedAt' => $row['updated_at']
    ];
}
