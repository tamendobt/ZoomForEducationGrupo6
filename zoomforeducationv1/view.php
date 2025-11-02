<?php
require(__DIR__ . '/../../config.php');
require_once($CFG->dirroot . '/mod/zoom/lib.php'); // Funciones oficiales de Zoom

$id = required_param('id', PARAM_INT); // course_module ID de tu plugin zoomforeducationv1
$cm = get_coursemodule_from_id('zoomforeducationv1', $id, 0, false, MUST_EXIST);
$course = $DB->get_record('course', ['id' => $cm->course], '*', MUST_EXIST);

// Verifica acceso
require_login($course, true, $cm);

echo $OUTPUT->header();
echo $OUTPUT->heading(get_string('pluginname', 'zoomforeducationv1'));

// Busca reunión Zoom del curso
$zoom = $DB->get_record('zoom', ['course' => $course->id], '*', IGNORE_MULTIPLE);

if (!$zoom) {
    echo $OUTPUT->notification('No hay reunión Zoom asignada a este curso.', 'notifyproblem');
    echo $OUTPUT->footer();
    exit;
}

// Definimos meetingNumber y role para React
$meetingNumber = $zoom->meeting_id;
$meetingPassword = $zoom->password;
$role = 0; // participante

?>

<div id="root"></div>

<script>
    window.__ZOOM_MEETING = {
        meetingNumber: "<?php echo $meetingNumber; ?>",
        password: "<?php echo $meetingPassword; ?>",
        role: <?php echo $role; ?>,
        sdkKey: "<?php echo $sdkKey; ?>",
        signature: "<?php echo $signature; ?>"
    };
</script>

<script type="module" src="<?php echo $CFG->wwwroot; ?>/mod/zoomforeducationv1/app/assets/index-sFHjtI2_.js"></script>

<?php
echo $OUTPUT->footer();
